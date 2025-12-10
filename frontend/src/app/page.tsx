"use client";

import { useEffect, useRef } from "react";
import { useAccount } from "wagmi";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { motion, AnimatePresence } from "framer-motion";
import { StatusBar } from "@/components/StatusBar";
import { GameBoard } from "@/components/GameBoard";
import { useFheStore } from "@/store/useFheStore";
import { useGameStore } from "@/store/useGameStore";

export default function Home() {
  const { isConnected } = useAccount();
  const gameRef = useRef<HTMLDivElement>(null);
  const { initFhevm, fhevmStatus } = useFheStore();
  const { resetForNewPlay } = useGameStore();

  // Initialize FHEVM on mount
  useEffect(() => {
    initFhevm();
  }, [initFhevm]);

  // Reset game state on disconnect
  useEffect(() => {
    if (!isConnected) {
      resetForNewPlay();
    }
  }, [isConnected, resetForNewPlay]);

  // Scroll to game when connected
  const scrollToGame = () => {
    setTimeout(() => {
      gameRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  };

  return (
    <main className="min-h-screen relative overflow-hidden">
      {/* Status Bar */}
      <StatusBar />

      {/* Floating Background Shapes */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="floating-shape absolute top-20 left-10 w-32 h-32 rounded-full bg-carnival-purple" />
        <div className="floating-shape absolute top-40 right-20 w-24 h-24 rounded-full bg-carnival-pink" />
        <div className="floating-shape absolute bottom-32 left-1/4 w-40 h-40 rounded-full bg-carnival-blue" />
        <div className="floating-shape absolute bottom-20 right-1/3 w-28 h-28 rounded-full bg-carnival-yellow" />
      </div>

      {/* Hero Section */}
      <section className="min-h-screen flex flex-col items-center justify-center px-4 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center"
        >
          {/* Logo / Title */}
          <motion.h1
            className="font-fun text-6xl md:text-8xl mb-4"
            style={{
              background: "linear-gradient(135deg, #FFD93D, #FF8C42, #FF6B9D, #C44DFF)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              textShadow: "0 0 60px rgba(255, 107, 157, 0.5)",
            }}
            animate={{ scale: [1, 1.02, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            Funny Num
          </motion.h1>

          <motion.p
            className="text-xl md:text-2xl text-gray-400 mb-2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            🎰 FHE-Powered Number Guessing 🎲
          </motion.p>

          <motion.div
            className="flex items-center justify-center gap-2 text-sm text-gray-500 mb-12"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            <span className="inline-block w-2 h-2 rounded-full bg-carnival-green animate-pulse" />
            100% On-Chain • Zero Knowledge
          </motion.div>

          {/* Connect / Play Button */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.6 }}
          >
            {!isConnected ? (
              <div className="flex flex-col items-center gap-4">
                <ConnectButton.Custom>
                  {({ openConnectModal }) => (
                    <button
                      onClick={openConnectModal}
                      className="btn-carnival"
                      disabled={fhevmStatus !== "ready"}
                    >
                      {fhevmStatus === "ready" ? "🎪 Connect Wallet" : "⏳ Loading..."}
                    </button>
                  )}
                </ConnectButton.Custom>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-6">
                <div className="flex items-center gap-3 px-6 py-3 rounded-full bg-gray-800/50 border border-gray-700">
                  <ConnectButton showBalance={false} />
                </div>
                
                <motion.button
                  onClick={scrollToGame}
                  className="btn-carnival"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  🎯 Play Now
                </motion.button>
              </div>
            )}
          </motion.div>

          {/* Scroll indicator */}
          <AnimatePresence>
            {isConnected && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="mt-12"
              >
                <motion.div
                  animate={{ y: [0, 10, 0] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                  className="text-carnival-purple text-4xl"
                >
                  ↓
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </section>

      {/* Game Section */}
      <AnimatePresence>
        {isConnected && (
          <motion.section
            ref={gameRef}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="min-h-screen flex items-center justify-center px-4 py-20"
          >
            <GameBoard />
          </motion.section>
        )}
      </AnimatePresence>
    </main>
  );
}
