import { Environment, Lightformer } from "@react-three/drei";

/**
 * Local, procedural studio lighting (no HDR download) —
 * long softboxes give the clear-coated frame realistic reflections.
 */
export default function Studio({ warm = true }) {
  return (
    <>
      <ambientLight intensity={0.15} />
      <directionalLight
        position={[3, 5, 2]}
        intensity={2.2}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0004}
      />
      <Environment resolution={256} frames={1}>
        <color attach="background" args={["#0b0b0c"]} />
        <Lightformer form="rect" intensity={3} position={[0, 4, -2]} scale={[10, 1.2, 1]} rotation-x={Math.PI / 2} />
        <Lightformer form="rect" intensity={2} position={[-5, 1, -1]} scale={[8, 1.5, 1]} rotation-y={Math.PI / 2} />
        <Lightformer form="rect" intensity={1.4} position={[5, 1, 1]} scale={[8, 1.5, 1]} rotation-y={-Math.PI / 2} />
        {warm && (
          <Lightformer form="ring" color="#FF5B1F" intensity={6} position={[3, 2, 4]} scale={2.2} onUpdate={(s) => s.lookAt(0, 0, 0)} />
        )}
      </Environment>
    </>
  );
}
