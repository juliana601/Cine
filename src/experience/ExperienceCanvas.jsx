import { Component, useEffect } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { PCFShadowMap } from "three";

class RenderBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onFailure(); }
  render() { return this.state.failed ? null : this.props.children; }
}

function RendererStatus({ onReady, onFailure }) {
  const canvas = useThree(({ gl }) => gl.domElement);
  useEffect(() => {
    canvas.addEventListener("webglcontextlost", onFailure);
    onReady();
    return () => canvas.removeEventListener("webglcontextlost", onFailure);
  }, [canvas, onReady, onFailure]);
  return null;
}

export default function ExperienceCanvas({ children, onReady, onFailure }) {
  return (
    <div className="experience-canvas" aria-hidden="true">
      <RenderBoundary onFailure={onFailure}>
        <Canvas camera={{ position: [0, 0, 10], fov: 36, near: 0.1, far: 60 }}
          shadows={{ type: PCFShadowMap }} dpr={[1, 1.5]} gl={{ alpha: false, antialias: true }} style={{touchAction:"pan-y",overflow:"clip"}}>
          {children}
          <RendererStatus onReady={onReady} onFailure={onFailure} />
        </Canvas>
      </RenderBoundary>
    </div>
  );
}
