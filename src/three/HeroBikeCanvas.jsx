import { useEffect, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Float } from "@react-three/drei";
import { BikeModel } from "./Bike";
import Studio from "./Studio";

function Rig({ progressRef, pointerRef, reduced }) {
  const group = useRef();
  useFrame((state, dt) => {
    const g = group.current;
    if (!g) return;
    const p = progressRef?.current ?? 0;
    const t = state.clock.elapsedTime;
    const idle = reduced ? 0 : Math.sin(t * 0.35) * 0.08;
    const targetY = -0.55 + pointerRef.current.x * 0.35 + p * Math.PI * 0.9 + idle;
    const targetX = 0.06 + pointerRef.current.y * -0.08;
    const k = 1 - Math.pow(0.002, Math.min(dt, 0.05));
    g.rotation.y += (targetY - g.rotation.y) * k;
    g.rotation.x += (targetX - g.rotation.x) * k;
    g.position.y = -0.18 - p * 0.25;
  });
  return (
    <group ref={group}>
      <Float enabled={!reduced} speed={1.4} rotationIntensity={0.08} floatIntensity={0.25} floatingRange={[-0.015, 0.03]}>
        <BikeModel spin={reduced ? 0 : 1} pedal={!reduced} position={[0, 0.34, 0]} />
      </Float>
      <ContactShadows position={[0, -0.02, 0]} opacity={0.7} scale={3.2} blur={2.4} far={1} resolution={512} color="#000" />
    </group>
  );
}

/** Hero WebGL stage — the bike tracks the cursor and turns as you scroll. */
export default function HeroBikeCanvas({ progressRef, active = true, reduced = false }) {
  const pointerRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const onMove = (e) => {
      pointerRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerRef.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  return (
    <Canvas
      shadows
      dpr={[1, 1.75]}
      frameloop={active ? "always" : "never"}
      camera={{ position: [0, 0.32, 3.05], fov: 32 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      aria-hidden="true"
    >
      <Studio />
      <Rig progressRef={progressRef} pointerRef={pointerRef} reduced={reduced} />
    </Canvas>
  );
}
