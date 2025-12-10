import { create } from "zustand";

type FhevmStatus = "idle" | "initializing" | "ready" | "error";

interface FheStore {
  fhevmStatus: FhevmStatus;
  fhevmError: string | null;
  fhevmInstance: any;
  
  setFhevmStatus: (status: FhevmStatus) => void;
  setFhevmError: (error: string | null) => void;
  initFhevm: () => Promise<void>;
}

export const useFheStore = create<FheStore>((set, get) => ({
  fhevmStatus: "idle",
  fhevmError: null,
  fhevmInstance: null,
  
  setFhevmStatus: (status) => set({ fhevmStatus: status }),
  setFhevmError: (error) => set({ fhevmError: error }),
  
  initFhevm: async () => {
    if (get().fhevmStatus === "ready" || get().fhevmStatus === "initializing") {
      return;
    }
    
    set({ fhevmStatus: "initializing", fhevmError: null });
    
    try {
      const { initFhevm } = await import("@/lib/fhe");
      const instance = await initFhevm();
      set({ fhevmStatus: "ready", fhevmInstance: instance });
    } catch (error: any) {
      set({
        fhevmStatus: "error",
        fhevmError: error.message || "Failed to initialize FHEVM",
      });
    }
  },
}));

