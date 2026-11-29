import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, OrbitControls, Sparkles } from "@react-three/drei";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { D20, faceDirection } from "./D20";

function DieMotion({ rolling, result }: { rolling: boolean; result: number }) {
  const ref = useRef<THREE.Group>(null);
  const started = useRef(0);
  const target = useRef(new THREE.Quaternion());
  useEffect(() => {
    target.current.setFromUnitVectors(faceDirection(result), new THREE.Vector3(0, 1, 0));
  }, [result]);
  useEffect(() => { if (rolling) started.current = performance.now(); }, [rolling]);
  useFrame((_, delta) => {
    if (!ref.current) return;
    if (!rolling) {
      ref.current.position.y = THREE.MathUtils.lerp(ref.current.position.y, 0.05, delta * 5);
      ref.current.quaternion.slerp(target.current, Math.min(delta * 4, 1));
      return;
    }
    const t = Math.min((performance.now() - started.current) / 2100, 1);
    ref.current.position.y = 0.12 + Math.abs(Math.sin(t * Math.PI * 3.2)) * (1.8 * (1 - t) + 0.18);
    ref.current.rotation.x += delta * (11 * (1 - t) + 2);
    ref.current.rotation.y += delta * (14 * (1 - t) + 2);
    ref.current.rotation.z += delta * (8 * (1 - t) + 1);
    ref.current.quaternion.slerp(target.current, Math.max(0, (t - 0.55) / 0.45) * delta * 5);
  });
  return <group ref={ref} position={[0, .3, 0]}><D20 result={result} /></group>;
}

export function DiceScene({ rolling, result }: { rolling: boolean; result: number }) {
  return <Canvas shadows dpr={[1, 1.5]} camera={{ position: [0, 2.8, 5.2], fov: 34 }}>
    <color attach="background" args={["#090711"]} />
    <ambientLight intensity={0.55} />
    <spotLight position={[3, 5, 4]} intensity={90} angle={0.35} penumbra={0.8} castShadow color="#ffe1a0" />
    <pointLight position={[-3, 1, -2]} intensity={25} color="#9f53ff" />
    <DieMotion rolling={rolling} result={result} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow position={[0, -1.05, 0]}><planeGeometry args={[20, 20]} /><meshStandardMaterial color="#15101f" metalness={0.3} roughness={0.7} /></mesh>
    <Sparkles count={rolling ? 90 : 24} scale={4} size={rolling ? 3 : 1.5} speed={rolling ? 1.6 : 0.25} color={result === 20 ? "#ffd35a" : result === 1 ? "#e44d67" : "#b983ff"} />
    <Environment preset="night" />
    <OrbitControls enablePan={false} enableZoom={false} autoRotate={false} />
  </Canvas>;
}
