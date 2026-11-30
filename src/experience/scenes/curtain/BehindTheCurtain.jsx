import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import CurtainPanel from './CurtainPanel';
import StageLighting from './StageLighting';
import { useVelvetMaterial } from './useVelvetMaterial';
export default function BehindTheCurtain({motion}){
 const material=useVelvetMaterial();const group=useRef();
 useFrame(()=>{if(group.current)group.current.visible=(motion.current.journey||0)<.27;});
 return <>
  <color attach="background" args={['#090909']}/>
  <group ref={group}>
   <StageLighting motion={motion}/>
   <mesh rotation-x={-Math.PI/2} position={[0,-3.76,5.5]} receiveShadow><planeGeometry args={[100,11]}/><meshStandardMaterial color="#332927" roughness={.88}/></mesh>
   <CurtainPanel side={-1} motion={motion} material={material}/><CurtainPanel side={1} motion={motion} material={material}/>
  </group>
 </>;
}
