"use client";

import { motion } from "framer-motion";
import { GuessResult } from "@/store/useGameStore";

interface ResultDisplayProps {
  result: GuessResult;
}

export function ResultDisplay({ result }: ResultDisplayProps) {
  if (!result) {
    return (
      <div className="text-2xl text-gray-600">
        —
      </div>
    );
  }

  const config = {
    too_low: {
      emoji: "⬆️",
      text: "Higher!",
      color: "text-carnival-blue",
    },
    too_high: {
      emoji: "⬇️",
      text: "Lower!",
      color: "text-carnival-orange",
    },
    correct: {
      emoji: "🎯",
      text: "Correct!",
      color: "text-carnival-green",
    },
  };

  const { emoji, text, color } = config[result];

  return (
    <motion.div
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      className={`text-2xl ${color}`}
    >
      <motion.span
        animate={result === "correct" ? { rotate: [0, 10, -10, 0] } : {}}
        transition={{ duration: 0.5, repeat: result === "correct" ? 3 : 0 }}
      >
        {emoji}
      </motion.span>
    </motion.div>
  );
}

