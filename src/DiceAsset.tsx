import { useLoader } from "@react-three/fiber";
import { useMemo } from "react";
import * as THREE from "three";
import { FBXLoader } from "three/examples/jsm/loaders/FBXLoader.js";
import type { DiceMode } from "./roll";

const assetUrl = `${import.meta.env.BASE_URL}assets/source/d100d10d12d20d4d8d6.fbx`;

function matches(object: THREE.Object3D, mode: DiceMode) {
  let current: THREE.Object3D | null = object;
  const names: string[] = [];
  while (current) { names.push(current.name.toLowerCase()); current = current.parent; }
  const name = names.join("/");
  if (mode === "d20") return name === "d20" || name.includes("d20");
  return name === "d100" || name === "d10" || name.includes("d100") || name.includes("d10");
}

export function DiceAsset({ mode }: { mode: DiceMode }) {
  const source = useLoader(FBXLoader, assetUrl);
  const scene = useMemo(() => {
    const clone = source.clone(true);
    let selected = 0;
    clone.traverse((object) => {
      if (!(object as THREE.Mesh).isMesh) return;
      const mesh = object as THREE.Mesh;
      if (matches(mesh, mode)) {
        selected += 1;
        mesh.visible = true;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        if (Array.isArray(mesh.material)) mesh.material = mesh.material.map(material => material.clone());
        else if (mesh.material) mesh.material = mesh.material.clone();
        if (mode === "d100") {
          let current: THREE.Object3D | null = mesh;
          const names: string[] = [];
          while (current) { names.push(current.name.toLowerCase()); current = current.parent; }
          const name = names.join("/");
          mesh.position.x += name.includes("d100") ? -0.85 : 0.85;
        }
      } else {
        mesh.visible = false;
      }
    });
    if (!selected) {
      clone.traverse(object => { if ((object as THREE.Mesh).isMesh) object.visible = true; });
    }
    clone.scale.setScalar(mode === "d100" ? 0.012 : 0.014);
    clone.position.y = -0.65;
    return clone;
  }, [source, mode]);
  return <primitive object={scene} />;
}
