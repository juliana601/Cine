import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { createCurtainGeometry } from "./curtainGeometry";

export default function CurtainPanel({ side, motion, material }) {
  const mesh = useRef(null);
  const narrow = useThree(({ size }) => size.width < Math.max(1,size.height));
  const geometry = useMemo(() => createCurtainGeometry(side, narrow), [side, narrow]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  const width = useThree(({ size }) => 3.35 * Math.max(1,size.width) / Math.max(1,size.height));
  useFrame(({ clock }) => {
    if ((motion.current.journey || 0) > .28 || !mesh.current) return;
    const p = motion.current.open;
    const time = clock.elapsedTime;
    const weights = mesh.current.morphTargetInfluences;
    // Slight breathing in the drape, independent of the scroll position.
    const breath = 0.0022 * (1 + Math.sin(time * 0.36 + side));
    const shape = p + breath * (1 - p);
    for (let i = 0; i < weights.length; i++) {
      weights[i] = Math.max(0, 1 - Math.abs(weights.length * shape - (i + 1)));
    }
  });
  return (
    <mesh ref={mesh} args={[geometry, material]} scale-x={width} castShadow receiveShadow />
  );
}
