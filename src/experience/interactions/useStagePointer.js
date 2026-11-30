import { useEffect } from "react";

export function useStagePointer(stage, motion, enabled) {
  useEffect(() => {
    if (!enabled) return;
    const node = stage.current;
    function move(event) {
      if (event.pointerType === "touch") return;
      const rect = node.getBoundingClientRect();
      motion.current.x = 2 * (event.clientX - rect.left) / rect.width - 1;
      motion.current.y = 1 - 2 * (event.clientY - rect.top) / rect.height;
    }
    function reset() {
      motion.current.x = motion.current.y = 0;
    }
    node.addEventListener("pointermove", move);
    node.addEventListener("pointerleave", reset);
    return () => {
      node.removeEventListener("pointermove", move);
      node.removeEventListener("pointerleave", reset);
      reset();
    };
  }, [stage, motion, enabled]);
}
