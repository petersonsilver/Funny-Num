// FHE utilities using @zama-fhe/relayer-sdk
let instance: any = null;
let isInitializing = false;
let initError: string | null = null;

/**
 * Convert Uint8Array to hex string (contract needs 0x prefix)
 */
export function toHexString(arr: Uint8Array): `0x${string}` {
  return `0x${Array.from(arr).map(b => b.toString(16).padStart(2, "0")).join("")}`;
}

/**
 * Initialize FHEVM instance with SepoliaConfig
 */
export async function initFhevm(): Promise<any> {
  if (typeof window === "undefined") {
    throw new Error("FHEVM can only be initialized in browser");
  }
  
  if (instance) return instance;
  if (initError) throw new Error(initError);
  
  // Prevent concurrent initialization
  if (isInitializing) {
    return new Promise((resolve, reject) => {
      const check = setInterval(() => {
        if (instance) {
          clearInterval(check);
          resolve(instance);
        }
        if (initError) {
          clearInterval(check);
          reject(new Error(initError));
        }
      }, 100);
      
      setTimeout(() => {
        clearInterval(check);
        reject(new Error("FHEVM initialization timeout"));
      }, 30000);
    });
  }
  
  isInitializing = true;
  
  try {
    // Dynamic import to avoid SSR issues
    const sdk = await import("@zama-fhe/relayer-sdk/web");
    
    // Initialize with thread: 0 to avoid COOP/COEP header issues
    await sdk.initSDK({ thread: 0 });
    
    // Create instance with SepoliaConfig (uses correct relayer URL internally)
    instance = await sdk.createInstance(sdk.SepoliaConfig);
    
    return instance;
  } catch (error: any) {
    initError = error.message || "Failed to initialize FHEVM";
    throw error;
  } finally {
    isInitializing = false;
  }
}

export function getFhevmInstance(): any {
  return instance;
}

export function isFhevmReady(): boolean {
  return instance !== null;
}

export function getFhevmError(): string | null {
  return initError;
}

/**
 * Encrypt a number (1-100) for submission to the contract
 */
export async function encryptNumber(
  contractAddress: string,
  userAddress: string,
  value: number
): Promise<{ handle: Uint8Array; inputProof: Uint8Array }> {
  const fhevm = await initFhevm();
  
  const input = fhevm.createEncryptedInput(contractAddress, userAddress);
  input.add8(value);
  
  const encrypted = await input.encrypt();
  
  return {
    handle: encrypted.handles[0],
    inputProof: encrypted.inputProof,
  };
}

/**
 * Request user decryption using SDK's userDecrypt with proper EIP-712 signature
 */
export async function decryptResult(
  contractAddress: string,
  ciphertext: bigint | string,
  userAddress: string,
  signer: any
): Promise<number> {
  const fhevm = await initFhevm();
  
  // Generate keypair for decryption
  const keypair = fhevm.generateKeypair();
  const publicKey = keypair.publicKey;
  const privateKey = keypair.privateKey;
  
  // Format public key as hex string
  const publicKeyHex = typeof publicKey === 'string' 
    ? (publicKey.startsWith('0x') ? publicKey : `0x${publicKey}`)
    : toHexString(publicKey);
  
  // Create EIP-712 data for signing
  const startTimestamp = Math.floor(Date.now() / 1000);
  const durationDays = 1;
  
  const eip712Data = fhevm.createEIP712(
    publicKeyHex,
    [contractAddress],
    startTimestamp,
    durationDays
  );
  
  // Extract types without EIP712Domain for viem/wagmi
  const typesWithoutDomain: Record<string, any> = {};
  for (const [key, value] of Object.entries(eip712Data.types)) {
    if (key !== 'EIP712Domain') {
      typesWithoutDomain[key] = value;
    }
  }
  
  // Sign using wagmi's signTypedData format
  const signature = await signer.signTypedData({
    domain: eip712Data.domain,
    types: typesWithoutDomain,
    primaryType: eip712Data.primaryType,
    message: eip712Data.message,
  });
  
  // Format the handle
  const handleHex = typeof ciphertext === 'string' 
    ? ciphertext 
    : `0x${ciphertext.toString(16).padStart(64, '0')}`;
  
  // Prepare handles for userDecrypt
  const handles = [{
    handle: handleHex,
    contractAddress: contractAddress,
  }];
  
  // Call SDK's userDecrypt with retry for rate limiting
  // Reduced retries since user can manually retry from UI
  const maxRetries = 3;
  let lastError: Error | null = null;
  
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const decrypted = await fhevm.userDecrypt(
        handles,
        privateKey,
        publicKeyHex,
        signature,
        [contractAddress],
        userAddress,
        startTimestamp,
        durationDays
      );
      
      // Parse the result - SDK returns object with handle as key
      if (decrypted && typeof decrypted === 'object') {
        // Case 1: Object with handle as key (e.g., {"0x...": 1n})
        const values = Object.values(decrypted);
        if (values.length > 0 && values[0] !== undefined && values[0] !== null) {
          return Number(values[0]);
        }
        
        // Case 2: Array format (e.g., [1n])
        if (Array.isArray(decrypted) && decrypted.length > 0) {
          return Number(decrypted[0]);
        }
      }
      
      throw new Error("No decryption result returned");
    } catch (error: any) {
      lastError = error;
      
      // Check if it's a rate limit error
      if (error.message?.includes("rate limit") || error.message?.includes("429")) {
        if (attempt < maxRetries) {
          // Wait before retrying (exponential backoff)
          const waitTime = Math.pow(2, attempt) * 2500;
          await new Promise(resolve => setTimeout(resolve, waitTime));
          continue;
        }
      }
      
      // For non-rate-limit errors, throw immediately
      if (!error.message?.includes("rate limit") && !error.message?.includes("429")) {
        throw error;
      }
    }
  }
  
  throw lastError || new Error("Decryption failed after retries");
}
