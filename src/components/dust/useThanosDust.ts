import { useCallback, useEffect, useRef } from "react";
import { ThanosDust } from "./ThanosDust";

/**
 * Starts the dust effect for every element marked with `data-dust`.
 * Returns a function that brings all dissolved text back.
 */
export const useThanosDust = () => {
  const dust = useRef<ThanosDust | null>(null);

  useEffect(() => {
    const instance = new ThanosDust();
    dust.current = instance;
    return () => {
      instance.destroy();
      dust.current = null;
    };
  }, []);

  return useCallback(() => dust.current?.reset(), []);
};
