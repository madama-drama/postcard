import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type RefObject,
} from "react";
import { ThanosDust } from "./ThanosDust";

/**
 * Starts the dust effect for every element marked with `data-dust`.
 * Returns a function that brings all dissolved text back.
 */
export const useThanosDust = (frontRef: RefObject<HTMLDivElement | null>) => {
  const [FRONT, setFRONT] = useState(0);
  const dust = useRef<ThanosDust | null>(null);

  useEffect(() => {
    const front = (frontRef.current?.offsetTop || 0) / window.innerHeight - 0.05;
    setFRONT(front);

    const instance = new ThanosDust(front);
    dust.current = instance;

    return () => {
      instance.destroy();
      dust.current = null;
    };
  }, [frontRef]);

  return [useCallback(() => dust.current?.reset(), []), FRONT] as const;
};
