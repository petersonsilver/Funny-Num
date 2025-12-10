export const CONTRACT_ADDRESS: `0x${string}` = "0x4e7B146cDA5258ecAb073174d7132E8A6A53DcD6";

export const FUNNY_NUM_ABI = [
  {
    inputs: [
      { internalType: "externalEuint8", name: "encryptedGuess", type: "bytes32" },
      { internalType: "bytes", name: "inputProof", type: "bytes" },
    ],
    name: "play",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [],
    name: "getLastResult",
    outputs: [{ internalType: "bytes32", name: "", type: "bytes32" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "RESULT_TOO_LOW",
    outputs: [{ internalType: "uint8", name: "", type: "uint8" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "RESULT_TOO_HIGH",
    outputs: [{ internalType: "uint8", name: "", type: "uint8" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "RESULT_CORRECT",
    outputs: [{ internalType: "uint8", name: "", type: "uint8" }],
    stateMutability: "view",
    type: "function",
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, internalType: "address", name: "player", type: "address" },
      { indexed: false, internalType: "bytes32", name: "resultHandle", type: "bytes32" },
    ],
    name: "GuessSubmitted",
    type: "event",
  },
] as const;
