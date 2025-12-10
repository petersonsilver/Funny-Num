import { create } from "zustand";

export type GameStatus = 
  | "idle"           // Ready to play
  | "encrypting"     // Encrypting user input
  | "submitting"     // Submitting to chain (tx pending)
  | "decrypting"     // Decrypting result
  | "result";        // Showing result

export type GuessResult = "too_low" | "too_high" | "correct" | null;

interface GameStore {
  status: GameStatus;
  selectedNumber: number | null;
  lastResult: GuessResult;
  playCount: number;
  
  setStatus: (status: GameStatus) => void;
  setSelectedNumber: (num: number | null) => void;
  setLastResult: (result: GuessResult) => void;
  incrementPlayCount: () => void;
  resetForNewPlay: () => void;
}

export const useGameStore = create<GameStore>((set) => ({
  status: "idle",
  selectedNumber: null,
  lastResult: null,
  playCount: 0,
  
  setStatus: (status) => set({ status }),
  setSelectedNumber: (num) => set({ selectedNumber: num }),
  setLastResult: (result) => set({ lastResult: result }),
  incrementPlayCount: () => set((state) => ({ playCount: state.playCount + 1 })),
  resetForNewPlay: () => set({
    status: "idle",
    selectedNumber: null,
    lastResult: null,
  }),
}));
