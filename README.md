# 🎰 Funny Num

A trustless number guessing game powered by FHE. The secret number is encrypted on-chain — nobody can see it, not even validators. You submit an encrypted guess, the contract compares ciphertexts, and only you can decrypt the result: Higher, Lower, or Correct.

## 🎮 How to Play

1. **Pick a Number** — Select any number between 1 and 100
2. **Encrypt & Submit** — Your guess is encrypted in-browser before hitting the chain
3. **Get Your Hint** — The contract compares encrypted values and tells you: Higher, Lower, or Correct!
4. **Try Again** — Each play generates a fresh encrypted target, keeping the game unpredictable

## ✨ Core Features

| Feature | Description |
|---------|-------------|
| 🎲 **On-chain Randomness** | `FHE.randEuint8()` generates truly random encrypted numbers |
| 🔒 **End-to-End Encryption** | User input encrypted in browser, never exposed as plaintext |
| ⚡ **One-Click Gameplay** | Single transaction handles encryption, comparison, and result |
| 🔓 **User-Controlled Decryption** | EIP-712 signature ensures only you can reveal your result |
| 🎨 **Polished UX** | Animated feedback for encrypting, submitting, and decrypting states |

## 🛠 Technology

**Smart Contract**
- Solidity 0.8.24 with FHEVM v0.9
- FHE operations: `randEuint8`, `eq`, `gt`, `select`, `allow`
- Deployed on Sepolia testnet

**Frontend**
- Next.js 14 with App Router
- TypeScript + Tailwind CSS + Framer Motion
- RainbowKit + wagmi for wallet connection
- `@zama-fhe/relayer-sdk` for browser-side encryption

## 📜 Contract Deployment

The contract is deployed and verified on Sepolia:

| Network | Contract Address | Explorer |
|---------|------------------|----------|
| Sepolia | `0x4e7B146cDA5258ecAb073174d7132E8A6A53DcD6` | [View on Etherscan ↗](https://sepolia.etherscan.io/address/0x4e7B146cDA5258ecAb073174d7132E8A6A53DcD6#code) |

## 🧪 Test Results

Run the test suite:

```bash
cd contracts && npm test
```

Output:

```
  FunnyNum
    Deployment
      ✔ Should deploy successfully
      ✔ Should have correct result constants
    Game State
      ✔ Should return zero handle for player with no game
      ✔ Should have separate results per player
    Contract Interface
      ✔ Should have play function with correct signature
      ✔ Should have getLastResult function
      ✔ Should emit GuessSubmitted event on play

  7 passing (1s)
```

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- A wallet with Sepolia ETH ([faucet](https://sepoliafaucet.com))

### Installation

```bash
# Clone and install
git clone <repo-url>
cd funny-num

# Install contract dependencies
cd contracts
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### Configuration

Create environment files:

**`contracts/.env`**
```
PRIVATE_KEY=your_private_key
SEPOLIA_RPC_URL=https://eth-sepolia.g.alchemy.com/v2/your_key
ETHERSCAN_API_KEY=your_etherscan_key
```

**`frontend/.env.local`**
```
NEXT_PUBLIC_CONTRACT_ADDRESS=0x4e7B146cDA5258ecAb073174d7132E8A6A53DcD6
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=your_project_id
```

### Run Locally

```bash
cd frontend
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) and connect your wallet to play!

## 📄 License

MIT
