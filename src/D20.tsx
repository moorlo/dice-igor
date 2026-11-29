import { Text } from "@react-three/drei";
import * as THREE from "three";
import { useMemo } from "react";

const GOLD = "#f4c76a";

export function faceDirection(faceNumber: number) {
  const geo = new THREE.IcosahedronGeometry(1, 0).toNonIndexed();
  const index = Math.max(0, Math.min(19, faceNumber - 1)) * 3;
  const a = new THREE.Vector3().fromBufferAttribute(geo.attributes.position, index);
  const b = new THREE.Vector3().fromBufferAttribute(geo.attributes.position, index + 1);
  const c = new THREE.Vector3().fromBufferAttribute(geo.attributes.position, index + 2);
  geo.dispose();
  return a.add(b).add(c).divideScalar(3).normalize();
}

export function D20({ result }: { result: number }) {
  const faces = useMemo(() => {
    const geo = new THREE.IcosahedronGeometry(1.35, 0).toNonIndexed();
    const out: { center: THREE.Vector3; normal: THREE.Vector3; number: number }[] = [];
    for (let i = 0; i < geo.attributes.position.count; i += 3) {
      const a = new THREE.Vector3().fromBufferAttribute(geo.attributes.position, i);
      const b = new THREE.Vector3().fromBufferAttribute(geo.attributes.position, i + 1);
      const c = new THREE.Vector3().fromBufferAttribute(geo.attributes.position, i + 2);
      const center = a.clone().add(b).add(c).divideScalar(3).normalize().multiplyScalar(1.37);
      const normal = b.clone().sub(a).cross(c.clone().sub(a)).normalize();
      out.push({ center, normal, number: i / 3 + 1 });
    }
    geo.dispose();
    return out;
  }, []);
  return <group>
    <mesh castShadow receiveShadow>
      <icosahedronGeometry args={[1.35, 0]} />
      <meshStandardMaterial color="#9b4dca" metalness={0.72} roughness={0.22} flatShading emissive="#2b0f45" emissiveIntensity={0.35} />
    </mesh>
    {faces.map((face) => {
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), face.normal);
      return <Text key={face.number} position={face.center} quaternion={q} fontSize={face.number === result ? 0.26 : 0.19} color={face.number === result ? "#fff5b0" : GOLD} anchorX="center" anchorY="middle" outlineWidth={0.018} outlineColor="#281332">
        {face.number}
      </Text>;
    })}
  </group>;
}
