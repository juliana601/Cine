import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Object3D } from "three";

export default function StageLighting({ motion }) {
  const halfWidth = useThree(({ size }) => 3.35 * Math.max(1,size.width) / Math.max(1,size.height));
  const aim = useMemo(() => new Object3D(), []);
  const backLight = useRef(null);
  const floorLight = useRef(null);
  useFrame(() => {
    const open = motion.current.open;
    backLight.current.intensity = 8 + 9 * open;
    floorLight.current.intensity = 7 * open;
  });
  return (
    <>
      <ambientLight intensity={0.115} />
      <primitive object={aim} position={[halfWidth * 0.48, -0.42, 0]} />
      <spotLight color="#F3ECDD" position={[halfWidth * 0.87, 3.75, 2.6]} target={aim}
        intensity={68} angle={0.89} penumbra={1} castShadow shadow-mapSize={[1024, 1024]}
        shadow-camera-near={0.5} shadow-camera-far={18} shadow-radius={3}
        shadow-normalBias={0.012} shadow-bias={-0.00015} />
      <pointLight color="#F3ECDD" position={[-halfWidth * 0.95, -1.8, 1.9]} intensity={8} />
      <pointLight ref={backLight} color="#B99A65" position={[0.4, -0.65, -3.7]} intensity={8} />
      <pointLight ref={floorLight} color="#F3ECDD" position={[-0.8, -2.35, -2.6]} intensity={0} distance={6} />
    </>
  );
}
