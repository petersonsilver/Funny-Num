"use client";

import { useState } from "react";
import { motion } from "framer-motion";

interface NumberPickerProps {
  selectedNumber: number | null;
  onSelect: (num: number | null) => void;
  disabled?: boolean;
}

export function NumberPicker({ selectedNumber, onSelect, disabled }: NumberPickerProps) {
  const [currentPage, setCurrentPage] = useState(0);
  const numbersPerPage = 20; // 4x5 grid
  const totalPages = 5; // 100 numbers / 20 per page

  const getPageNumbers = () => {
    const start = currentPage * numbersPerPage + 1;
    return Array.from({ length: numbersPerPage }, (_, i) => start + i);
  };

  const handleNumberClick = (num: number) => {
    if (disabled) return;
    onSelect(selectedNumber === num ? null : num);
  };

  return (
    <div className="space-y-4">
      {/* Page Navigation */}
      <div className="flex justify-center items-center gap-2 mb-4">
        {Array.from({ length: totalPages }, (_, i) => (
          <button
            key={i}
            onClick={() => setCurrentPage(i)}
            className={`w-10 h-10 rounded-xl font-bold text-sm transition-all ${
              currentPage === i
                ? "bg-carnival-purple text-white glow"
                : "bg-gray-800 text-gray-400 hover:bg-gray-700"
            }`}
          >
            {i * numbersPerPage + 1}-{(i + 1) * numbersPerPage}
          </button>
        ))}
      </div>

      {/* Number Grid - 4x5 */}
      <motion.div
        key={currentPage}
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -20 }}
        className="grid grid-cols-5 gap-2"
      >
        {getPageNumbers().map((num) => (
          <motion.button
            key={num}
            onClick={() => handleNumberClick(num)}
            disabled={disabled}
            className={`number-tile aspect-square rounded-xl flex items-center justify-center text-xl font-bold
              ${selectedNumber === num ? "selected" : ""}
              ${disabled ? "opacity-50 cursor-not-allowed" : ""}
            `}
            whileHover={disabled ? {} : { scale: 1.05 }}
            whileTap={disabled ? {} : { scale: 0.95 }}
          >
            <span
              className={`${
                selectedNumber === num
                  ? "text-carnival-green"
                  : "text-gray-300"
              }`}
            >
              {num}
            </span>
          </motion.button>
        ))}
      </motion.div>

      {/* Quick select slider */}
      <div className="mt-6 px-4">
        <input
          type="range"
          min="1"
          max="100"
          value={selectedNumber || 50}
          onChange={(e) => {
            const val = parseInt(e.target.value);
            onSelect(val);
            setCurrentPage(Math.floor((val - 1) / numbersPerPage));
          }}
          disabled={disabled}
          className="w-full h-2 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-carnival-purple"
        />
        <div className="flex justify-between text-xs text-gray-500 mt-1">
          <span>1</span>
          <span className="text-carnival-purple font-bold">
            {selectedNumber || "?"}
          </span>
          <span>100</span>
        </div>
      </div>
    </div>
  );
}

