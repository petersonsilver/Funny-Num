"use client";

import { useCallback, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAccount, useWriteContract, usePublicClient, useWalletClient } from "wagmi";
import { NumberPicker } from "./NumberPicker";
import { LoadingOverlay } from "./LoadingOverlay";
import { Confetti } from "./Confetti";
import { useGameStore, GuessResult } from "@/store/useGameStore";
import { useFheStore } from "@/store/useFheStore";
import { CONTRACT_ADDRESS, FUNNY_NUM_ABI } from "@/lib/contract";
import { encryptNumber, toHexString, decryptResult } from "@/lib/fhe";

export function GameBoard() {
  const { address } = useAccount();
  const { data: walletClient } = useWalletClient();
  const publicClient = usePublicClient();
  const { fhevmStatus } = useFheStore();
  const {
    status,
    setStatus,
    selectedNumber,
    setSelectedNumber,
    lastResult,
    setLastResult,
    playCount,
    incrementPlayCount,
    resetForNewPlay,
  } = useGameStore();

  const [showConfetti, setShowConfetti] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Save pending decrypt handle for retry
  const [pendingDecryptHandle, setPendingDecryptHandle] = useState<string | null>(null);
  const [isRetryingDecrypt, setIsRetryingDecrypt] = useState(false);

  const { writeContractAsync } = useWriteContract();

  // Submit guess - single transaction
  const handleSubmitGuess = useCallback(async () => {
    if (!address || !walletClient || !publicClient || selectedNumber === null || fhevmStatus !== "ready") return;
    
    setError(null);
    
    try {
      // Step 1: Encrypt
      setStatus("encrypting");
      const { handle, inputProof } = await encryptNumber(
        CONTRACT_ADDRESS,
        address,
        selectedNumber
      );
      
      // Step 2: Submit to chain
      setStatus("submitting");
      const hash = await writeContractAsync({
        address: CONTRACT_ADDRESS,
        abi: FUNNY_NUM_ABI,
        functionName: "play",
        args: [toHexString(handle) as `0x${string}`, toHexString(inputProof)],
        gas: BigInt(2000000),
      });
      
      // Wait for transaction to be mined
      const receipt = await publicClient.waitForTransactionReceipt({ 
        hash,
        confirmations: 2,
      });
      
      if (receipt.status !== "success") {
        throw new Error("Transaction failed");
      }
      
      // Step 3: Get result from contract
      setStatus("decrypting");
      
      // Wait a bit for the state to be updated
      await new Promise((resolve) => setTimeout(resolve, 3000));
      
      // Read the result handle from contract
      const resultHandle = await publicClient.readContract({
        address: CONTRACT_ADDRESS,
        abi: FUNNY_NUM_ABI,
        functionName: "getLastResult",
        account: address,
      });
      
      if (!resultHandle || resultHandle === "0x0000000000000000000000000000000000000000000000000000000000000000") {
        throw new Error("No result available, transaction may still be processing");
      }
      
      // Step 4: Decrypt the result using userDecrypt (requires signature)
      try {
        const decrypted = await decryptResult(
          CONTRACT_ADDRESS,
          resultHandle as unknown as bigint,
          address,
          walletClient
        );
        
        // Map result: 1=too low, 2=too high, 3=correct
        let result: GuessResult;
        if (decrypted === 3) {
          result = "correct";
        } else if (decrypted === 2) {
          result = "too_high";
        } else {
          result = "too_low";
        }
        
        // Step 5: Show result
        setLastResult(result);
        incrementPlayCount();
        setStatus("result");
        setPendingDecryptHandle(null);
        
        if (result === "correct") {
          setShowConfetti(true);
          setTimeout(() => setShowConfetti(false), 5000);
        }
      } catch (decryptErr: any) {
        // If rate limited, save the handle for retry
        if (decryptErr.message?.includes("rate limit") || decryptErr.message?.includes("429")) {
          setPendingDecryptHandle(resultHandle as string);
          setError("Relayer rate limited. Transaction succeeded! Click 'Retry Decrypt' when ready.");
          setStatus("idle");
        } else {
          throw decryptErr;
        }
      }
      
    } catch (err: any) {
      setError(err.message || "Something went wrong");
      setStatus("idle");
    }
  }, [
    address,
    walletClient,
    publicClient,
    selectedNumber,
    fhevmStatus,
    writeContractAsync,
    setStatus,
    setLastResult,
    incrementPlayCount,
  ]);

  // Retry decrypt with saved handle
  const handleRetryDecrypt = useCallback(async () => {
    if (!address || !walletClient || !pendingDecryptHandle) return;
    
    setIsRetryingDecrypt(true);
    setError(null);
    setStatus("decrypting");
    
    try {
      const decrypted = await decryptResult(
        CONTRACT_ADDRESS,
        pendingDecryptHandle,
        address,
        walletClient
      );
      
      let result: GuessResult;
      if (decrypted === 3) {
        result = "correct";
      } else if (decrypted === 2) {
        result = "too_high";
      } else {
        result = "too_low";
      }
      
      setLastResult(result);
      incrementPlayCount();
      setStatus("result");
      setPendingDecryptHandle(null);
      
      if (result === "correct") {
        setShowConfetti(true);
        setTimeout(() => setShowConfetti(false), 5000);
      }
    } catch (err: any) {
      if (err.message?.includes("rate limit") || err.message?.includes("429")) {
        setError("Still rate limited. Wait a minute and try again.");
      } else {
        setError(err.message || "Decryption failed");
      }
      setStatus("idle");
    } finally {
      setIsRetryingDecrypt(false);
    }
  }, [address, walletClient, pendingDecryptHandle, setStatus, setLastResult, incrementPlayCount]);

  // Play again
  const handlePlayAgain = useCallback(() => {
    setError(null);
    setPendingDecryptHandle(null);
    resetForNewPlay();
  }, [resetForNewPlay]);

  const isLoading = status === "encrypting" || status === "submitting" || status === "decrypting" || isRetryingDecrypt;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full max-w-2xl mx-auto"
    >
      {/* Confetti */}
      <AnimatePresence>
        {showConfetti && <Confetti />}
      </AnimatePresence>

      {/* Loading Overlay */}
      <AnimatePresence>
        {isLoading && <LoadingOverlay status={status} />}
      </AnimatePresence>

      {/* Game Card */}
      <div className="relative bg-gray-900/80 backdrop-blur-xl rounded-3xl border border-gray-800 p-8 overflow-hidden">
        {/* Decorative corners */}
        <div className="absolute top-0 left-0 w-20 h-20 border-t-4 border-l-4 border-carnival-purple rounded-tl-3xl" />
        <div className="absolute top-0 right-0 w-20 h-20 border-t-4 border-r-4 border-carnival-pink rounded-tr-3xl" />
        <div className="absolute bottom-0 left-0 w-20 h-20 border-b-4 border-l-4 border-carnival-blue rounded-bl-3xl" />
        <div className="absolute bottom-0 right-0 w-20 h-20 border-b-4 border-r-4 border-carnival-yellow rounded-br-3xl" />

        {/* Error Display */}
        {error && (
          <div className="mb-4 p-4 bg-red-500/20 border border-red-500/50 rounded-xl text-red-400 text-sm">
            {error}
            {/* Retry button for rate limit errors */}
            {pendingDecryptHandle && (
              <div className="mt-3">
                <button
                  onClick={handleRetryDecrypt}
                  disabled={isRetryingDecrypt}
                  className="px-4 py-2 bg-carnival-purple/80 hover:bg-carnival-purple text-white rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
                >
                  {isRetryingDecrypt ? "🔄 Decrypting..." : "🔓 Retry Decrypt"}
                </button>
                <span className="ml-3 text-xs text-gray-500">
                  (No new transaction needed)
                </span>
              </div>
            )}
          </div>
        )}

        {/* Result Screen */}
        {status === "result" ? (
          <div className="text-center py-8">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="mb-6"
            >
              {lastResult === "correct" ? (
                <>
                  <motion.div
                    animate={{ rotate: [0, 10, -10, 0] }}
                    transition={{ duration: 0.5, repeat: 3 }}
                    className="text-7xl mb-4"
                  >
                    🎉
                  </motion.div>
                  <h2 className="font-fun text-4xl text-carnival-green mb-2">
                    Correct!
                  </h2>
                  <p className="text-gray-400">
                    You guessed <span className="text-white font-bold">{selectedNumber}</span>
                  </p>
                </>
              ) : (
                <>
                  <div className="text-7xl mb-4">
                    {lastResult === "too_low" ? "⬆️" : "⬇️"}
                  </div>
                  <h2 className={`font-fun text-3xl mb-2 ${
                    lastResult === "too_low" ? "text-carnival-blue" : "text-carnival-orange"
                  }`}>
                    {lastResult === "too_low" ? "Too Low!" : "Too High!"}
                  </h2>
                  <p className="text-gray-400">
                    You guessed <span className="text-white font-bold">{selectedNumber}</span>
                  </p>
                  <p className="text-gray-500 text-sm mt-2">
                    The secret number was {lastResult === "too_low" ? "higher" : "lower"}
                  </p>
                </>
              )}
            </motion.div>

            <div className="text-sm text-gray-500 mb-6">
              Total plays: {playCount}
            </div>

            <button
              onClick={handlePlayAgain}
              className="btn-carnival"
            >
              🎲 Play Again
            </button>
          </div>
        ) : (
          <>
            {/* Header */}
            <div className="text-center mb-6">
              <h2 className="font-fun text-2xl text-white mb-2">Pick Your Number</h2>
              <p className="text-gray-500 text-sm">1 - 100</p>
            </div>

            {/* Number Picker */}
            <NumberPicker
              selectedNumber={selectedNumber}
              onSelect={setSelectedNumber}
              disabled={isLoading}
            />

            {/* Submit Button */}
            <div className="mt-8 text-center">
              <button
                onClick={handleSubmitGuess}
                className="btn-carnival"
                disabled={selectedNumber === null || isLoading || fhevmStatus !== "ready"}
              >
                {selectedNumber !== null ? `🎯 Submit ${selectedNumber}` : "Select a Number"}
              </button>
              
              {playCount > 0 && (
                <p className="text-gray-600 text-sm mt-4">
                  Plays: {playCount}
                </p>
              )}
            </div>
          </>
        )}
      </div>
    </motion.div>
  );
}
