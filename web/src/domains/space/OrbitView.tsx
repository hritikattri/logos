import { useEffect, useMemo, useState } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { useOrbitControls } from '../../components/diagram/useOrbitControls';
import { BufferGeometry, Vector3 } from 'three';
function Camera({ view }: { view: string }) {
  const { camera, invalidate } = useThree();
  const control = useOrbitControls();
  useEffect(() => {
    if (view === 'top') camera.position.set(0, 8, 0.01);
    else if (view === 'side') camera.position.set(0, 1, 8);
    else camera.position.set(3.6, 4.2, 5.6);
    camera.lookAt(0, 0, 0);
    control.target.set(0, 0, 0);
    control.update();
    invalidate();
  }, [camera, control, invalidate, view]);
  return null;
}
function Ring({ points, color }: { points: [number, number][]; color: string }) {
  const geometry = useMemo(
    () => new BufferGeometry().setFromPoints(points.map(([x, y]) => new Vector3(x, 0, y))),
    [points],
  );
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <lineLoop geometry={geometry}>
      <lineBasicMaterial color={color} />
    </lineLoop>
  );
}
export default function OrbitView() {
  const [view, setView] = useState('perspective');
  const planets = [
    { name: 'Mercury', r: 0.39, c: '#c5b5a5' },
    { name: 'Venus', r: 0.72, c: '#d6bc86' },
    { name: 'Earth', r: 1, c: '#79add5' },
    { name: 'Mars', r: 1.52, c: '#c37c59' },
    { name: 'Jupiter', r: 5.2, c: '#cdb494' },
  ];
  const rad = (r: number) => Math.log1p(r) * 2.1;
  return (
    <div className="ws-space-scene" aria-label="Interactive 3D schematic solar system">
      <div className="ws-camera" role="group" aria-label="Solar system viewpoint">
        {[
          ['perspective', '3D view'],
          ['top', 'Top'],
          ['side', 'Side'],
        ].map(([id, label]) => (
          <button key={id} aria-pressed={view === id} onClick={() => setView(id)}>
            {label}
          </button>
        ))}
      </div>
      <Canvas
        className="ws-three-canvas"
        camera={{ position: [3.6, 4.2, 5.6], fov: 40 }}
        frameloop="demand"
        dpr={[1, 1.5]}
        fallback={<p>3D is unavailable; use the distance diagram.</p>}
      >
        <color attach="background" args={['#142a38']} />
        <ambientLight intensity={1.1} />
        <pointLight position={[0, 1, 0]} intensity={15} />
        <mesh>
          <sphereGeometry args={[0.22, 32, 24]} />
          <meshStandardMaterial color="#f2c777" emissive="#d08e2f" emissiveIntensity={0.7} />
        </mesh>
        {planets.map((p, i) => {
          const r = rad(p.r),
            a = i * 1.24 + 0.5;
          return (
            <group key={p.name}>
              <Ring
                points={Array.from({ length: 96 }, (_, j) => [
                  r * Math.cos((j * 2 * Math.PI) / 96),
                  r * Math.sin((j * 2 * Math.PI) / 96),
                ])}
                color="#668597"
              />
              <mesh position={[r * Math.cos(a), 0, r * Math.sin(a)]}>
                <sphereGeometry args={[i === 4 ? 0.18 : 0.085, 24, 18]} />
                <meshStandardMaterial color={p.c} />
              </mesh>
            </group>
          );
        })}
        <Camera view={view} />
      </Canvas>
      <p>
        Drag to orbit; zoom to inspect. Distances are compressed, body sizes enlarged, and angles
        illustrative.
      </p>
      <div className="ws-planet-legend">
        {planets.map((p) => (
          <span key={p.name}>
            <i style={{ background: p.c }} />
            {p.name}
          </span>
        ))}
      </div>
    </div>
  );
}
