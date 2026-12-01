import {Component,useEffect} from 'react';
import {Canvas,useThree} from '@react-three/fiber';
import {PCFShadowMap} from 'three';

class RenderBoundary extends Component {
 state={failed:false};
 static getDerivedStateFromError(){return {failed:true};}
 componentDidCatch(error){console.error('[VELVET] Error de renderización 3D:',error);this.props.onFailure();}
 render(){return this.state.failed?null:this.props.children;}
}
function RendererStatus({onReady,onContextLost,onContextRestored}){
 const canvas=useThree(({gl})=>gl.domElement);
 useEffect(()=>{
  function lost(event){event.preventDefault();console.warn('[VELVET] Contexto WebGL perdido; esperando restauración');onContextLost();}
  function restored(){onContextRestored();}
  canvas.addEventListener('webglcontextlost',lost);
  canvas.addEventListener('webglcontextrestored',restored);
  onReady();
  return()=>{canvas.removeEventListener('webglcontextlost',lost);canvas.removeEventListener('webglcontextrestored',restored);};
 },[canvas,onReady,onContextLost,onContextRestored]);
 return null;
}
export default function ExperienceCanvas({children,onReady,onFailure,onContextLost,onContextRestored,running=true}){
 return <div className="experience-canvas" aria-hidden="true">
  <RenderBoundary onFailure={onFailure}>
   <Canvas camera={{position:[0,0,10],fov:36,near:.1,far:60}}
    shadows={{type:PCFShadowMap}} dpr={1}
    frameloop={running?'always':'never'}
    gl={{alpha:false,antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:false}}
    style={{touchAction:'pan-y',overflow:'clip'}}>
    {children}
    <RendererStatus onReady={onReady} onContextLost={onContextLost} onContextRestored={onContextRestored}/>
   </Canvas>
  </RenderBoundary>
 </div>;
}
