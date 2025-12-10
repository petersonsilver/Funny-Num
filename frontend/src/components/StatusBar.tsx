"use client";

import { motion } from "framer-motion";
import { useFheStore } from "@/store/useFheStore";
import { CONTRACT_ADDRESS } from "@/lib/contract";

export function StatusBar() {
  const { fhevmStatus, fhevmError } = useFheStore();

  const getStatusColor = () => {
    switch (fhevmStatus) {
      case "ready":
        return "bg-carnival-green";
      case "initializing":
        return "bg-carnival-yellow animate-pulse";
      case "error":
        return "bg-carnival-red";
      default:
        return "bg-gray-500";
    }
  };

  const getStatusText = () => {
    switch (fhevmStatus) {
      case "ready":
        return "FHEVM Ready";
      case "initializing":
        return "Initializing...";
      case "error":
        return fhevmError || "Error";
      default:
        return "Idle";
    }
  };

  const shortenAddress = (addr: string) => {
    if (!addr || addr === "0x0000000000000000000000000000000000000000") {
      return "Not Set";
    }
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  };

  const openExplorer = () => {
    if (CONTRACT_ADDRESS && CONTRACT_ADDRESS !== "0x0000000000000000000000000000000000000000") {
      window.open(`https://sepolia.etherscan.io/address/${CONTRACT_ADDRESS}`, "_blank");
    }
  };

  return (
    <motion.div
      initial={{ y: -50, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="status-bar fixed top-0 left-0 right-0 z-50 px-4 py-2"
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between text-sm">
        {/* FHEVM Status */}
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${getStatusColor()}`} />
          <span className="text-gray-400">{getStatusText()}</span>
        </div>

        {/* Contract Address */}
        <button
          onClick={openExplorer}
          className="flex items-center gap-2 px-3 py-1 rounded-lg bg-gray-800/50 hover:bg-gray-700/50 transition-colors"
          disabled={CONTRACT_ADDRESS === "0x0000000000000000000000000000000000000000"}
        >
          <span className="text-gray-500">Contract:</span>
          <span className="text-carnival-purple font-mono">
            {shortenAddress(CONTRACT_ADDRESS)}
          </span>
          <svg
            className="w-3 h-3 text-gray-500"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
            />
          </svg>
        </button>
      </div>
    </motion.div>
  );
}

