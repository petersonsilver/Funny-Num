"use client";

import { motion } from "framer-motion";
import { GameStatus } from "@/store/useGameStore";

interface LoadingOverlayProps {
  status: GameStatus;
}

const statusConfig: Record<string, { emoji: string; text: string; color: string }> = {
  starting: {
    emoji: "🎰",
    text: "Starting Game...",
    color: "from-carnival-purple to-carnival-pink",
  },
  encrypting: {
    emoji: "🔐",
    text: "Encrypting...",
    color: "from-carnival-blue to-carnival-purple",
  },
  submitting: {
    emoji: "⛓️",
    text: "Submitting to Chain...",
    color: "from-carnival-orange to-carnival-yellow",
  },
  decrypting: {
    emoji: "🔓",
    text: "Decrypting Result...",
    color: "from-carnival-green to-carnival-blue",
  },
};

export function LoadingOverlay({ status }: LoadingOverlayProps) {
  const config = statusConfig[status] || statusConfig.starting;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm"
    >
      <motion.div
        initial={{ scale: 0.8, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.8, y: 20 }}
        className="text-center"
      >
        {/* Animated emoji */}
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            rotate: [0, 5, -5, 0],
          }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="text-7xl mb-6"
        >
          {config.emoji}
        </motion.div>

        {/* Loading text */}
        <h3
          className={`font-fun text-2xl bg-gradient-to-r ${config.color} bg-clip-text text-transparent`}
        >
          {config.text}
        </h3>

        {/* Progress dots */}
        <div className="flex justify-center gap-2 mt-4">
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              animate={{
                scale: [1, 1.5, 1],
                opacity: [0.5, 1, 0.5],
              }}
              transition={{
                duration: 1,
                repeat: Infinity,
                delay: i * 0.2,
              }}
              className="w-3 h-3 rounded-full bg-carnival-purple"
            />
          ))}
        </div>

        {/* Progress bar */}
        <div className="mt-6 w-48 h-1 bg-gray-800 rounded-full overflow-hidden mx-auto">
          <motion.div
            className={`h-full bg-gradient-to-r ${config.color}`}
            initial={{ width: "0%" }}
            animate={{ width: "100%" }}
            transition={{
              duration: 3,
              repeat: Infinity,
              ease: "linear",
            }}
          />
        </div>
      </motion.div>
    </motion.div>
  );
}

