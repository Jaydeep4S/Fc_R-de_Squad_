import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Grid, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { BikeModel } from "./Bike";
import Studio from "./Studio";
import { ROUTE } from "../data/content";

const RADIAL = 10;
const TUBULAR = 220;

/** Equirectangular projection of lat/lng onto the XZ plane, centred on the route. */
export function useRouteCurve() {
  return useMemo(() => {
    const pts = [ROUTE.start, ...ROUTE.waypoints, ROUTE.end];
    const cLat = (ROUTE.start.lat + ROUTE.end.lat) / 2;
    const cLng = (ROUTE.start.lng + ROUTE.end.lng) / 2;
    const k = 1.35;
    const cos = Math.cos((cLat * Math.PI) / 180);
    const project = (p) => new THREE.Vector3((p.lng - cLng) * k * cos, 0, -(p.lat - cLat) * k);

    let vecs = pts.map(project);
    if (ROUTE.waypoints.length === 0) {
      // Schematic arc only — replace with real waypoints in content.js
      const [a, b] = vecs;
      const mid = a.clone().lerp(b, 0.5);
      const normal = new THREE.Vector3(-(b.z - a.z), 0, b.x - a.x).normalize().multiplyScalar(0.45);
      vecs = [a, a.clone().lerp(b, 0.25).add(normal.clone().multiplyScalar(0.7)), mid.add(normal), a.clone().lerp(b, 0.75).add(normal.clone().multiplyScalar(0.6)), b];
    }
    vecs.forEach((v) => (v.y = 0.04));
    return { curve: new THREE.CatmullRomCurve3(vecs, false, "centripetal"), start: vecs[0], end: vecs[vecs.length - 1] };
  }, []);
}

function Terrain() {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(22, 22, 160, 160);
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const h =
        Math.sin(x * 1.3) * Math.cos(y * 1.1) * 0.06 +
        Math.sin(x * 3.1 + y * 2.3) * 0.02 +
        Math.max(0, Math.sin((x + y) * 0.7)) * 0.05;
      pos.setZ(i, h - 0.08);
    }
    g.computeVertexNormals();
    return g;
  }, []);
  return (
    <mesh geometry={geo} rotation-x={-Math.PI / 2} receiveShadow>
      <meshStandardMaterial color="#1d1d21" roughness={0.9} metalness={0.05} flatShading />
    </mesh>
  );
}

function CityPin({ position, tone = "volt" }) {
  const ring = useRef();
  useFrame((s) => {
    if (!ring.current) return;
    const t = (s.clock.elapsedTime * 0.6) % 1;
    ring.current.scale.setScalar(0.4 + t * 1.6);
    ring.current.material.opacity = 0.7 * (1 - t);
  });
  const color = tone === "volt" ? "#FF5B1F" : "#F2EFE9";
  return (
    <group position={position}>
      <mesh position={[0, 0.25, 0]}>
        <cylinderGeometry args={[0.006, 0.006, 0.5, 8]} />
        <meshBasicMaterial color={color} transparent opacity={0.8} />
      </mesh>
      <mesh position={[0, 0.5, 0]}>
        <sphereGeometry args={[0.035, 24, 24]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={2.5} />
      </mesh>
      <mesh ref={ring} rotation-x={-Math.PI / 2} position={[0, 0.01, 0]}>
        <ringGeometry args={[0.08, 0.1, 48]} />
        <meshBasicMaterial color={color} transparent opacity={0.6} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

function Route({ progressRef, labelRefs }) {
  const { curve, start, end } = useRouteCurve();
  const tube = useRef();
  const ghost = useMemo(() => new THREE.TubeGeometry(curve, TUBULAR, 0.012, 6, false), [curve]);
  const geo = useMemo(() => new THREE.TubeGeometry(curve, TUBULAR, 0.028, RADIAL, false), [curve]);
  const rider = useRef();
  const glow = useRef();
  const tmp = useMemo(() => ({ p: new THREE.Vector3(), t: new THREE.Vector3() }), []);

  useFrame(() => {
    const p = THREE.MathUtils.clamp(progressRef.current, 0, 1);
    geo.setDrawRange(0, Math.floor(p * TUBULAR) * RADIAL * 6);
    const u = Math.max(0.0001, Math.min(0.9999, p));
    curve.getPointAt(u, tmp.p);
    curve.getTangentAt(u, tmp.t);
    if (rider.current) {
      rider.current.position.copy(tmp.p);
      rider.current.rotation.y = Math.atan2(-tmp.t.z, tmp.t.x);
    }
    if (glow.current) glow.current.position.copy(tmp.p);
  });

  return (
    <>
      <mesh geometry={ghost}>
        <meshBasicMaterial color="#F2EFE9" transparent opacity={0.12} />
      </mesh>
      <mesh ref={tube} geometry={geo}>
        <meshStandardMaterial color="#FF5B1F" emissive="#FF5B1F" emissiveIntensity={1.8} toneMapped={false} />
      </mesh>
      <group ref={rider}>
        <BikeModel scale={0.22} position={[0, 0.08, 0]} spin={1.4} />
      </group>
      <pointLight ref={glow} color="#FF5B1F" intensity={2} distance={1.2} />
      <CityPin position={start} />
      <CityPin position={end} tone="bone" />
      <LabelTracker anchors={[start, end]} labelRefs={labelRefs} />
    </>
  );
}

/** Pulls the camera back on narrow/portrait screens so the whole route stays in frame. */
function FitCamera({ base = 5.48 }) {
  const { camera, size, scene } = useThree();
  useEffect(() => {
    const aspect = size.width / size.height;
    const k = Math.min(2.2, Math.max(1, 1.55 / aspect));
    camera.position.setLength(base * k);
    camera.updateProjectionMatrix();
    if (scene.fog) {
      scene.fog.near = 5.5 * k;
      scene.fog.far = 12 * k;
    }
  }, [camera, size, scene, base]);
  return null;
}

/** Projects 3D anchor points to screen space and moves DOM labels (crisp text, no extra React roots). */
function LabelTracker({ anchors, labelRefs }) {
  const v = useMemo(() => new THREE.Vector3(), []);
  useFrame(({ camera, size }) => {
    anchors.forEach((a, i) => {
      const el = labelRefs.current[i];
      if (!el) return;
      v.set(a.x, a.y + 0.62, a.z).project(camera);
      const x = (v.x * 0.5 + 0.5) * size.width;
      const y = (-v.y * 0.5 + 0.5) * size.height;
      el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -100%)`;
      el.style.opacity = v.z < 1 ? "1" : "0";
    });
  });
  return null;
}

function Autoplay({ progressRef, playing, onProgress }) {
  const last = useRef(-1);
  useFrame((_, dt) => {
    if (playing) {
      progressRef.current = (progressRef.current + Math.min(dt, 0.05) * 0.06) % 1.0001;
    }
    // throttle React updates for the accessible slider/readout
    const rounded = Math.round(progressRef.current * 100);
    if (rounded !== last.current) {
      last.current = rounded;
      onProgress?.(rounded);
    }
  });
  return null;
}

export default function RouteScene(props) {
  const labelRefs = useRef([]);
  const cities = [ROUTE.start, ROUTE.end];
  return (
    <div className="absolute inset-0">
      <RouteCanvas {...props} labelRefs={labelRefs} />
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {cities.map((c, i) => (
          <div
            key={c.name}
            ref={(el) => (labelRefs.current[i] = el)}
            className="absolute left-0 top-0 select-none whitespace-nowrap text-center opacity-0 will-change-transform"
          >
            <div className="font-display text-2xl uppercase leading-none text-bone md:text-4xl">{c.name}</div>
            <div className="mt-1 font-mono text-[9px] uppercase tracking-[0.25em] text-volt md:text-[10px]">
              {i === 0 ? "Start" : "Finish"} · {c.region}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function RouteCanvas({ progressRef, playing, onProgress, active = true, interactive = true, labelRefs }) {
  useEffect(() => {
    if (progressRef.current == null) progressRef.current = 0;
  }, [progressRef]);

  return (
    <Canvas
      shadows
      dpr={[1, 1.6]}
      frameloop={active ? "always" : "never"}
      camera={{ position: [-4.3, 3.3, 0.5], fov: 40 }}
      gl={{ antialias: true, alpha: true }}
      aria-hidden="true"
    >
      <fog attach="fog" args={["#151517", 5.5, 12]} />
      <hemisphereLight args={["#F2EFE9", "#0E0E0F", 0.5]} />
      <Studio warm={false} />
      <Terrain />
      <Grid
        position={[0, -0.06, 0]}
        args={[12, 12]}
        cellSize={0.25}
        cellThickness={0.5}
        cellColor="#2a2a2f"
        sectionSize={1}
        sectionThickness={1}
        sectionColor="#3d2a22"
        fadeDistance={10}
        fadeStrength={1.6}
        infiniteGrid
      />
      <Route progressRef={progressRef} labelRefs={labelRefs} />
      <FitCamera />
      <Autoplay progressRef={progressRef} playing={playing} onProgress={onProgress} />
      <OrbitControls
        enabled={interactive}
        enableZoom={false}
        enablePan={false}
        minPolarAngle={0.5}
        maxPolarAngle={1.25}
        autoRotate={false}
        target={[0, 0, 0]}
      />
    </Canvas>
  );
}
