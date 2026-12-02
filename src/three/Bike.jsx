import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

/**
 * Procedural road bike, built from real-world proportions (metres):
 * ~1.0 m wheelbase, 700c wheels, drop bars, compact frame geometry.
 * No external model files: loads instantly, scales to any screen.
 */

const V = (x, y, z = 0) => new THREE.Vector3(x, y, z);
const UP = V(0, 1, 0);

// Key frame points (side profile in the XY plane)
const P = {
  rear: V(-0.5, 0),
  front: V(0.5, 0),
  bb: V(-0.08, -0.07),
  seatTop: V(-0.215, 0.46),
  seatStayTop: V(-0.2, 0.42),
  headTop: V(0.375, 0.43),
  headBottom: V(0.415, 0.29),
};

export function useBikeMaterials() {
  return useMemo(
    () => ({
      frame: new THREE.MeshPhysicalMaterial({
        color: "#FF5B1F",
        metalness: 0.55,
        roughness: 0.28,
        clearcoat: 1,
        clearcoatRoughness: 0.08,
      }),
      carbon: new THREE.MeshPhysicalMaterial({
        color: "#141416",
        metalness: 0.3,
        roughness: 0.35,
        clearcoat: 0.8,
        clearcoatRoughness: 0.2,
      }),
      alloy: new THREE.MeshStandardMaterial({ color: "#C9CCD1", metalness: 1, roughness: 0.22 }),
      darkAlloy: new THREE.MeshStandardMaterial({ color: "#3A3B40", metalness: 0.9, roughness: 0.35 }),
      rubber: new THREE.MeshStandardMaterial({ color: "#0B0B0C", metalness: 0, roughness: 0.92 }),
      tape: new THREE.MeshStandardMaterial({ color: "#121213", metalness: 0, roughness: 0.75 }),
      spoke: new THREE.MeshStandardMaterial({ color: "#B8BBC0", metalness: 1, roughness: 0.3 }),
      accent: new THREE.MeshStandardMaterial({
        color: "#F2EFE9",
        metalness: 0.1,
        roughness: 0.5,
      }),
    }),
    [],
  );
}

/** Cylinder spanning two points. */
function Tube({ a, b, r = 0.016, r2, material, segments = 20 }) {
  const { position, quaternion, length } = useMemo(() => {
    const dir = new THREE.Vector3().subVectors(b, a);
    const length = dir.length();
    const q = new THREE.Quaternion().setFromUnitVectors(UP, dir.clone().normalize());
    return { position: a.clone().add(b).multiplyScalar(0.5), quaternion: q, length };
  }, [a, b]);
  return (
    <mesh position={position} quaternion={quaternion} material={material} castShadow>
      <cylinderGeometry args={[r2 ?? r, r, length, segments]} />
    </mesh>
  );
}

/** Tube along a smooth curve (bars, chain, cables). */
function CurveTube({ points, r = 0.01, material, closed = false, segments = 64 }) {
  const geo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(points, closed, "centripetal");
    return new THREE.TubeGeometry(curve, segments, r, 12, closed);
  }, [points, r, closed, segments]);
  return <mesh geometry={geo} material={material} castShadow />;
}

function Wheel({ position, m, spinRef, front }) {
  const spokes = useMemo(() => {
    const out = [];
    const n = 24;
    for (let i = 0; i < n; i++) {
      const t = (i / n) * Math.PI * 2;
      const side = i % 2 === 0 ? 1 : -1;
      // spokes lace from the hub flange (offset in z) to the rim centre
      out.push({ a: V(Math.cos(t + 0.18) * 0.025, Math.sin(t + 0.18) * 0.025, side * 0.028), b: V(Math.cos(t) * 0.285, Math.sin(t) * 0.285, 0) });
    }
    return out;
  }, []);

  return (
    <group position={position}>
      <group ref={spinRef}>
        {/* tyre */}
        <mesh material={m.rubber} castShadow>
          <torusGeometry args={[0.338, 0.0175, 20, 96]} />
        </mesh>
        {/* deep-section carbon rim */}
        <mesh material={m.carbon} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.322, 0.322, 0.024, 96, 1, true]} />
        </mesh>
        <mesh material={m.carbon}>
          <torusGeometry args={[0.3, 0.013, 12, 96]} />
        </mesh>
        {/* rim decal band */}
        <mesh material={front ? m.frame : m.accent}>
          <torusGeometry args={[0.311, 0.0042, 8, 96, Math.PI * 0.55]} />
        </mesh>
        {/* spokes */}
        {spokes.map((s, i) => (
          <Tube key={i} a={s.a} b={s.b} r={0.0016} material={m.spoke} segments={5} />
        ))}
        {/* hub */}
        <mesh material={m.alloy} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.018, 0.018, 0.1, 24]} />
        </mesh>
        <mesh material={m.darkAlloy} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.03, 0.03, 0.06, 24]} />
        </mesh>
      </group>
      {/* disc brake rotor */}
      <mesh material={m.alloy} position={[0, 0, front ? -0.055 : -0.06]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.08, 0.08, 0.002, 48]} />
      </mesh>
    </group>
  );
}

export function BikeModel({ spin = 1, pedal = true, ...props }) {
  const m = useBikeMaterials();
  const rearSpin = useRef();
  const frontSpin = useRef();
  const crank = useRef();

  useFrame((_, dt) => {
    const d = Math.min(dt, 0.05) * spin;
    if (rearSpin.current) rearSpin.current.rotation.z -= d * 4.2;
    if (frontSpin.current) frontSpin.current.rotation.z -= d * 4.2;
    if (pedal && crank.current) crank.current.rotation.z -= d * 1.6;
  });

  const z = (v, dz) => V(v.x, v.y, dz);
  const stayW = 0.065;

  // Drop handlebar shape (one side), mirrored in z
  const barSide = (s) => [
    V(0.475, 0.5, 0),
    V(0.475, 0.5, s * 0.1),
    V(0.475, 0.5, s * 0.2),
    V(0.545, 0.49, s * 0.205),
    V(0.585, 0.44, s * 0.21),
    V(0.57, 0.375, s * 0.212),
    V(0.52, 0.36, s * 0.212),
    V(0.49, 0.37, s * 0.21),
  ];

  // chain loop around chainring (r 0.1 @ bb) and cassette (r 0.05 @ rear), on z = 0.06
  const chainZ = 0.062;
  const chain = [
    V(P.bb.x, P.bb.y + 0.1, chainZ),
    V(P.bb.x + 0.1, P.bb.y, chainZ),
    V(P.bb.x, P.bb.y - 0.1, chainZ),
    V((P.bb.x + P.rear.x) / 2, -0.085, chainZ),
    V(P.rear.x, -0.05, chainZ),
    V(P.rear.x - 0.05, 0, chainZ),
    V(P.rear.x, 0.05, chainZ),
    V((P.bb.x + P.rear.x) / 2, 0.045, chainZ),
  ];

  return (
    <group {...props}>
      {/* ── FRAME ─────────────────────────────── */}
      <Tube a={P.bb} b={P.headBottom} r={0.03} r2={0.026} material={m.frame} />
      <Tube a={P.seatTop} b={P.headTop} r={0.022} r2={0.02} material={m.frame} />
      <Tube a={P.bb} b={P.seatTop} r={0.026} r2={0.02} material={m.frame} />
      <Tube a={P.headBottom} b={P.headTop} r={0.03} r2={0.026} material={m.frame} />
      {[1, -1].map((s) => (
        <group key={s}>
          <Tube a={z(P.bb, s * 0.03)} b={z(P.rear, s * stayW)} r={0.013} material={m.frame} />
          <Tube a={z(P.seatStayTop, s * 0.015)} b={z(P.rear, s * stayW)} r={0.011} material={m.frame} />
          {/* fork blades */}
          <Tube a={z(P.headBottom, s * 0.022)} b={z(P.front, s * stayW)} r={0.016} r2={0.011} material={m.carbon} />
        </group>
      ))}
      {/* dropout plates */}
      {[1, -1].map((s) => (
        <mesh key={`do${s}`} position={[P.rear.x, P.rear.y, s * stayW]} material={m.darkAlloy}>
          <boxGeometry args={[0.05, 0.035, 0.008]} />
        </mesh>
      ))}

      {/* ── COCKPIT ───────────────────────────── */}
      <Tube a={P.headTop} b={V(0.37, 0.47)} r={0.017} material={m.carbon} />
      <Tube a={V(0.37, 0.47)} b={V(0.475, 0.5)} r={0.016} material={m.carbon} />
      <CurveTube points={barSide(1)} r={0.0125} material={m.tape} />
      <CurveTube points={barSide(-1)} r={0.0125} material={m.tape} />
      {/* brake hoods */}
      {[1, -1].map((s) => (
        <mesh key={`hood${s}`} position={[0.565, 0.485, s * 0.205]} rotation={[0, 0, -0.5]} material={m.carbon} castShadow>
          <capsuleGeometry args={[0.014, 0.05, 6, 12]} />
        </mesh>
      ))}
      {/* brake/shift cables */}
      <CurveTube
        points={[V(0.56, 0.48, 0.18), V(0.52, 0.53, 0.1), V(0.4, 0.5, 0.03), V(0.25, 0.42, 0.025), V(0.05, 0.2, 0.03)]}
        r={0.0035}
        material={m.rubber}
        segments={40}
      />

      {/* ── SEAT ──────────────────────────────── */}
      <Tube a={P.seatTop} b={V(-0.255, 0.62)} r={0.0135} material={m.alloy} />
      <mesh position={[-0.235, 0.64, 0]} material={m.carbon} castShadow>
        <boxGeometry args={[0.27, 0.022, 0.07]} />
      </mesh>
      <mesh position={[-0.33, 0.645, 0]} material={m.carbon} castShadow>
        <boxGeometry args={[0.09, 0.024, 0.13]} />
      </mesh>

      {/* ── DRIVETRAIN ────────────────────────── */}
      <group position={[P.bb.x, P.bb.y, 0]}>
        <mesh material={m.darkAlloy} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.022, 0.022, 0.13, 24]} />
        </mesh>
        <group ref={crank}>
          <mesh position={[0, 0, chainZ]} rotation={[Math.PI / 2, 0, 0]} material={m.darkAlloy}>
            <cylinderGeometry args={[0.105, 0.105, 0.006, 52]} />
          </mesh>
          <mesh position={[0, 0, chainZ + 0.004]} rotation={[Math.PI / 2, 0, 0]} material={m.alloy}>
            <torusGeometry args={[0.104, 0.004, 6, 52]} />
          </mesh>
          {[1, -1].map((s) => (
            <group key={`crank${s}`} rotation={[0, 0, s === 1 ? 0 : Math.PI]}>
              <mesh position={[0, -0.085, s * 0.075]} material={m.carbon}>
                <boxGeometry args={[0.024, 0.17, 0.014]} />
              </mesh>
              {/* pedal */}
              <mesh position={[0, -0.17, s * 0.11]} material={m.darkAlloy}>
                <boxGeometry args={[0.07, 0.014, 0.08]} />
              </mesh>
            </group>
          ))}
        </group>
      </group>
      <CurveTube points={chain} r={0.0045} material={m.darkAlloy} closed segments={90} />
      {/* cassette */}
      <mesh position={[P.rear.x, P.rear.y, chainZ]} rotation={[Math.PI / 2, 0, 0]} material={m.alloy}>
        <cylinderGeometry args={[0.055, 0.04, 0.035, 32]} />
      </mesh>
      {/* rear derailleur */}
      <mesh position={[P.rear.x + 0.01, -0.07, chainZ + 0.01]} rotation={[0, 0, 0.3]} material={m.darkAlloy}>
        <boxGeometry args={[0.022, 0.08, 0.02]} />
      </mesh>
      {/* bottle */}
      <group position={[0.11, 0.16, 0]} rotation={[0, 0, -1.02]}>
        <mesh material={m.accent} castShadow>
          <capsuleGeometry args={[0.034, 0.12, 8, 20]} />
        </mesh>
      </group>

      {/* ── WHEELS ────────────────────────────── */}
      <Wheel position={P.rear} m={m} spinRef={rearSpin} />
      <Wheel position={P.front} m={m} spinRef={frontSpin} front />
    </group>
  );
}
