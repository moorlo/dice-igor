import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, OrbitControls, Sparkles } from "@react-three/drei";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import RAPIER from "@dimforge/rapier3d-compat";
import { faceDirection } from "./D20";
import { DiceAsset } from "./DiceAsset";
import type { DiceMode } from "./roll";

type PhysicsState = { world: RAPIER.World; body: RAPIER.RigidBody };

function DieMotion({ rolling, mode, result, seed }: { rolling: boolean; mode: DiceMode; result: number; seed: number }) {
  const ref = useRef<THREE.Group>(null);
  const physics = useRef<PhysicsState | undefined>(undefined);
  const target = useRef(new THREE.Quaternion());
  const pending = useRef<{ seed: number; result: number } | undefined>(undefined);

  useEffect(() => {
    if (mode === "d20") target.current.setFromUnitVectors(faceDirection(result), new THREE.Vector3(0, 1, 0));
    else target.current.identity();
  }, [mode, result]);

  useEffect(() => {
    let active = true;
    RAPIER.init().then(() => {
      if (!active) return;
      const world = new RAPIER.World({ x: 0, y: -9.81, z: 0 });
      const floorBody = world.createRigidBody(RAPIER.RigidBodyDesc.fixed().setTranslation(0, -1.17, 0));
      world.createCollider(RAPIER.ColliderDesc.cuboid(5, 0.1, 5).setFriction(0.78), floorBody);
      const body = world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(0, 0.3, 0));
      world.createCollider(RAPIER.ColliderDesc.ball(1.3).setRestitution(0.48).setFriction(0.62), body);
      physics.current = { world, body };
      const first = pending.current;
      if (first) launch(body, first.seed);
    });
    return () => { active = false; physics.current?.world.free(); physics.current = undefined; };
  }, []);

  useEffect(() => {
    if (!rolling) return;
    pending.current = { seed, result };
    if (physics.current) launch(physics.current.body, seed);
  }, [rolling, result, seed]);

  useFrame((_, delta) => {
    if (!ref.current) return;
    if (rolling && physics.current) {
      physics.current.world.timestep = 1 / 120;
      physics.current.world.step();
      const position = physics.current.body.translation();
      const rotation = physics.current.body.rotation();
      ref.current.position.set(position.x, position.y, position.z);
      ref.current.quaternion.set(rotation.x, rotation.y, rotation.z, rotation.w);
      return;
    }
    if (!rolling) {
      ref.current.position.y = THREE.MathUtils.lerp(ref.current.position.y, 0.18, delta * 5);
      ref.current.quaternion.slerp(target.current, Math.min(delta * 4, 1));
    }
  });

  return <group ref={ref} position={[0, 0.3, 0]}><DiceAsset mode={mode} /></group>;
}

function launch(body: RAPIER.RigidBody, seed: number) {
  const n = seed % 997;
  body.setTranslation({ x: 0, y: 2.8, z: 0 }, true);
  body.setLinvel({ x: ((n % 9) - 4) * 0.08, y: 1.2 + (n % 5) * 0.08, z: ((n % 13) - 6) * 0.07 }, true);
  body.setRotation({ x: 0.13, y: 0.23, z: 0.07, w: 0.96 }, true);
  body.setAngvel({ x: 8 + (n % 5), y: 11 + (n % 7), z: 6 + (n % 4) }, true);
}

export function DiceScene({ rolling, mode, result, seed }: { rolling: boolean; mode: DiceMode; result: number; seed: number }) {
  return <Canvas shadows dpr={[1, 1.5]} camera={{ position: [0, 2.8, 5.2], fov: 34 }}>
    <color attach="background" args={["#090711"]} />
    <ambientLight intensity={0.55} />
    <spotLight position={[3, 5, 4]} intensity={90} angle={0.35} penumbra={0.8} castShadow color="#ffe1a0" />
    <pointLight position={[-3, 1, -2]} intensity={25} color="#9f53ff" />
    <DieMotion rolling={rolling} mode={mode} result={result} seed={seed} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow position={[0, -1.05, 0]}><planeGeometry args={[20, 20]} /><meshStandardMaterial color="#15101f" metalness={0.3} roughness={0.7} /></mesh>
    <Sparkles count={rolling ? 90 : 24} scale={4} size={rolling ? 3 : 1.5} speed={rolling ? 1.6 : 0.25} color={result === 20 || result === 100 ? "#ffd35a" : result === 1 ? "#e44d67" : "#b983ff"} />
    <Environment preset="night" />
    <OrbitControls enablePan={false} enableZoom={false} autoRotate={false} />
  </Canvas>;
}
