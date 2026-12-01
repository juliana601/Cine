import { useEffect, useMemo } from "react";
import { useLoader, useThree } from "@react-three/fiber";
import {
  DoubleSide, MeshPhysicalMaterial, RepeatWrapping, SRGBColorSpace, TextureLoader, Vector2,
} from "three";

const maps = ["pile.webp", "normal-gl.jpg", "roughness.webp"].map(
  (file) => `/textures/velour-velvet/${file}`,
);

export function useVelvetMaterial() {
  const originals = useLoader(TextureLoader, maps);
  const [material, textures] = useMemo(() => {
    const textures = originals.map((original) => {
      const texture = original.clone();
      texture.wrapS = texture.wrapT = RepeatWrapping;
      texture.anisotropy = 4;
      return texture;
    });
    const [pile, normal, roughness] = textures;
    pile.colorSpace = SRGBColorSpace;
    const material = new MeshPhysicalMaterial({
      color: "#62111D", map: pile, roughness: 1, roughnessMap: roughness,
      normalMap: normal, normalScale: new Vector2(0.65, 0.65),
      metalness: 0, specularIntensity: 0.055, sheen: 0.65,
      sheenColor: "#9d7979", sheenRoughness: 1, side: DoubleSide,
    });
    return [material, textures];
  }, [originals]);
  const aspect = useThree(({ size }) => Math.max(1,size.width) / Math.max(1,size.height));
  useEffect(() => {
    for (const texture of textures) texture.repeat.set(4.8 * aspect, 10);
  }, [textures, aspect]);
  useEffect(() => () => {
    material.dispose();
    textures.forEach((texture) => texture.dispose());
  }, [material, textures]);
  return material;
}
