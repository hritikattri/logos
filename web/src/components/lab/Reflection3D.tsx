import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ArrowHelper, Quaternion, Vector3 } from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type { Vec2 } from './reflections';
import { colors } from './board';
function Arrow({ tip, color }: { tip: Vec2; color: string }) {
  const arrow = useMemo(
      () => new ArrowHelper(new Vector3(1, 0, 0), new Vector3(), 1, color),
      [color],
    ),
    latest = useRef(tip);
  latest.current = tip;
  useFrame(() => {
    const direction = new Vector3(...latest.current, 0),
      length = direction.length();
    arrow.visible = length > 1e-8;
    if (arrow.visible) {
      arrow.setDirection(direction.normalize());
      arrow.setLength(length, 0.16, 0.1);
    }
  });
  useEffect(() => () => arrow.dispose(), [arrow]);
  return <primitive object={arrow} />;
}
function Camera({ front }: { front: boolean }) {
  const { camera, gl } = useThree();
  const controls = useMemo(() => new OrbitControls(camera, gl.domElement), [camera, gl]);
  useEffect(() => {
    camera.position.set(...((front ? [0, 0, 8] : [5, 4, 6]) as [number, number, number]));
    controls.target.set(0, 0, 0);
    controls.enableDamping = true;
    controls.update();
  }, [front, camera, controls]);
  useEffect(() => () => controls.dispose(), [controls]);
  useFrame(() => controls.update());
  return null;
}
export default function Reflection3D({
  input,
  tip,
  reverse,
  compare,
}: {
  input: Vec2;
  tip: Vec2;
  reverse: Vec2;
  compare: boolean;
}) {
  const [front, setFront] = useState(false),
    horizontal = useMemo(
      () => new Quaternion().setFromUnitVectors(new Vector3(0, 0, 1), new Vector3(0, 1, 0)),
      [],
    ),
    diagonal = useMemo(
      () =>
        new Quaternion().setFromUnitVectors(
          new Vector3(0, 0, 1),
          new Vector3(1, -1, 0).normalize(),
        ),
      [],
    );
  return (
    <div className="reflection-spatial">
      <p>
        The arrows still lie in the x–y plane. The transparent sheets extend the two mirror lines
        into planes. Drag to turn the camera; this changes the view, not the calculation.
      </p>
      <div className="spatial-camera">
        <button onClick={() => setFront(true)}>Front view</button>
        <button onClick={() => setFront(false)}>Angled view</button>
      </div>
      <div
        className="spatial-canvas"
        role="img"
        aria-label="Three dimensional view of the same reflection vectors and mirror planes"
      >
        <Canvas camera={{ position: [5, 4, 6], fov: 45 }}>
          <color attach="background" args={['#f2f5ec']} />
          <Camera front={front} />
          <gridHelper
            args={[6, 6, '#a2b6a2', '#ccd7c5']}
            rotation={[Math.PI / 2, 0, 0]}
            position={[0, 0, -0.02]}
          />
          <axesHelper args={[3]} />
          <mesh quaternion={horizontal}>
            <planeGeometry args={[6, 3]} />
            <meshBasicMaterial
              color={colors.first}
              transparent
              opacity={0.08}
              side={2}
              depthWrite={false}
            />
          </mesh>
          <mesh quaternion={diagonal}>
            <planeGeometry args={[6, 3]} />
            <meshBasicMaterial
              color={colors.first}
              transparent
              opacity={0.08}
              side={2}
              depthWrite={false}
            />
          </mesh>
          <Arrow tip={input} color={colors.input} />
          <Arrow tip={tip} color={colors.current} />
          {compare && <Arrow tip={reverse} color={colors.reverse} />}
        </Canvas>
      </div>
    </div>
  );
}
