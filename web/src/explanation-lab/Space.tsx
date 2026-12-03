import { Component, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import {
  BufferGeometry,
  Color,
  DoubleSide,
  Float32BufferAttribute,
  Quaternion,
  Vector3,
} from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { cross, hill, world } from './math';
import type { V3 } from './math';
type View = 'oblique' | 'overhead' | 'edge' | 'walker';
type Label = { id: string; text: string; point: V3; color: string };
export interface SpaceProps {
  kind?: 'vectors' | 'hill';
  v?: V3;
  reverse?: boolean;
  showU?: boolean;
  showV?: boolean;
  plane?: boolean;
  sheet?: boolean;
  normal?: boolean;
  tiles?: boolean;
  axes?: boolean;
  candidate?: V3;
  view?: View;
  walk?: number;
  axis?: 'east' | 'north';
  caption?: string;
}
class Boundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <div className="ex-space-fallback">
        This browser could not start the 3D view. The flat diagrams and measurements in this study
        remain available.
      </div>
    ) : (
      this.props.children
    );
  }
}
function Arrow({ end, color, opacity = 1 }: { end: V3; color: string; opacity?: number }) {
  const v = new Vector3(...world(end)),
    len = v.length();
  if (len < 1e-8)
    return (
      <mesh>
        <sphereGeometry args={[0.065, 16, 16]} />
        <meshStandardMaterial color={color} />
      </mesh>
    );
  const head = Math.min(0.25, len * 0.28),
    shaft = len - head,
    q = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), v.clone().normalize());
  return (
    <group quaternion={q}>
      <mesh position={[0, shaft / 2, 0]}>
        <cylinderGeometry args={[0.035, 0.035, shaft, 18]} />
        <meshStandardMaterial
          color={color}
          roughness={0.35}
          transparent={opacity < 1}
          opacity={opacity}
        />
      </mesh>
      <mesh position={[0, shaft + head / 2, 0]}>
        <coneGeometry args={[0.115, head, 24]} />
        <meshStandardMaterial
          color={color}
          roughness={0.35}
          transparent={opacity < 1}
          opacity={opacity}
        />
      </mesh>
    </group>
  );
}
function Path({ points, color, opacity = 1 }: { points: V3[]; color: string; opacity?: number }) {
  const geometry = useMemo(
    () =>
      new BufferGeometry().setFromPoints(
        points
          .slice(1)
          .flatMap((p, i) => [new Vector3(...world(points[i])), new Vector3(...world(p))]),
      ),
    [points],
  );
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <lineSegments geometry={geometry}>
      <lineBasicMaterial color={color} transparent opacity={opacity} />
    </lineSegments>
  );
}
function Plane({ v, tiles }: { v: V3; tiles: boolean }) {
  const geometry = useMemo(() => {
    const g = new BufferGeometry(),
      u: V3 = [2, 0, 0],
      sum: V3 = [2 + v[0], v[1], v[2]];
    g.setAttribute(
      'position',
      new Float32BufferAttribute(
        [[0, 0, 0], u, sum, [0, 0, 0], sum, v].flatMap((p) => world(p as V3)),
        3,
      ),
    );
    g.computeVertexNormals();
    return g;
  }, [v]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <>
      <mesh geometry={geometry}>
        <meshStandardMaterial
          color="#56b6a4"
          transparent
          opacity={0.25}
          side={DoubleSide}
          depthWrite={false}
        />
      </mesh>
      <Path
        points={[[0, 0, 0], [2, 0, 0], [2 + v[0], v[1], v[2]], v, [0, 0, 0]]}
        color="#6bd4c0"
        opacity={0.7}
      />
      {tiles &&
        Array.from({ length: 5 }, (_, i) => {
          const t = i / 4;
          return (
            <Path
              key={i}
              points={[
                [2 * t, 0, 0],
                [2 * t + v[0], v[1], v[2]],
              ]}
              color="#7fe1cf"
              opacity={0.5}
            />
          );
        })}
      {tiles &&
        Array.from({ length: 4 }, (_, i) => {
          const t = i / 3;
          return (
            <Path
              key={i}
              points={[
                [v[0] * t, v[1] * t, v[2] * t],
                [2 + v[0] * t, v[1] * t, v[2] * t],
              ]}
              color="#7fe1cf"
              opacity={0.5}
            />
          );
        })}
    </>
  );
}
function RightAngles({ v, normal }: { v: V3; normal: V3 }) {
  const length = Math.hypot(...normal);
  if (length < 1e-8) return null;
  const a = normal.map((x) => (0.24 * x) / length) as V3;
  return (
    <>
      {[[2, 0, 0] as V3, v].map((side, i) => {
        const len = Math.hypot(...side);
        if (len < 1e-8) return null;
        const b = side.map((x) => (0.24 * x) / len) as V3,
          sum = a.map((x, j) => x + b[j]) as V3;
        return <Path key={i} points={[a, sum, b]} color={i === 0 ? '#8edbca' : '#ecd0a2'} />;
      })}
    </>
  );
}
function Terrain({ walk, axis }: { walk: number; axis: 'east' | 'north' }) {
  const geometry = useMemo(() => {
    const p: number[] = [],
      c: number[] = [],
      indices: number[] = [],
      count = 44;
    for (let j = 0; j <= count; j++)
      for (let i = 0; i <= count; i++) {
        const x = -2 + (9 * i) / count,
          y = -2 + (9 * j) / count,
          z = hill(x, y) - 100;
        p.push(...world([x, y, z]));
        const color = new Color('#b2c9a2').lerp(
          new Color('#50725d'),
          Math.max(0, Math.min(1, (z + 3) / 12)),
        );
        c.push(color.r, color.g, color.b);
        if (i < count && j < count) {
          const a = j * (count + 1) + i;
          indices.push(a, a + 1, a + count + 2, a, a + count + 2, a + count + 1);
        }
      }
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(p, 3));
    g.setAttribute('color', new Float32BufferAttribute(c, 3));
    g.setIndex(indices);
    g.computeVertexNormals();
    return g;
  }, []);
  useEffect(() => () => geometry.dispose(), [geometry]);
  const x = axis === 'east' ? walk : 0,
    y = axis === 'north' ? walk : 0;
  return (
    <>
      <mesh geometry={geometry} receiveShadow>
        <meshStandardMaterial vertexColors side={DoubleSide} roughness={0.95} />
      </mesh>
      {Array.from({ length: 10 }, (_, i) => {
        const a = -2 + i;
        return (
          <group key={i}>
            <Path
              points={Array.from({ length: 70 }, (_, j) => {
                const b = -2 + (9 * j) / 69;
                return [a, b, hill(a, b) - 100 + 0.025] as V3;
              })}
              color="#dce7cc"
              opacity={0.32}
            />
            <Path
              points={Array.from({ length: 70 }, (_, j) => {
                const b = -2 + (9 * j) / 69;
                return [b, a, hill(b, a) - 100 + 0.025] as V3;
              })}
              color="#dce7cc"
              opacity={0.32}
            />
          </group>
        );
      })}
      <Path
        points={Array.from({ length: 81 }, (_, i) => {
          const t = (6 * i) / 80,
            a = axis === 'east' ? t : 0,
            b = axis === 'north' ? t : 0;
          return [a, b, hill(a, b) - 100 + 0.06] as V3;
        })}
        color="#bd7b3b"
      />
      <mesh position={world([x, y, hill(x, y) - 100 + 0.16])} castShadow>
        <sphereGeometry args={[0.17, 24, 24]} />
        <meshStandardMaterial color="#f8de9a" emissive="#ba955b" emissiveIntensity={0.22} />
      </mesh>
      <mesh position={world([0, 0, 0.09])}>
        <sphereGeometry args={[0.1, 16, 16]} />
        <meshStandardMaterial color="#f8f5de" />
      </mesh>
    </>
  );
}
function Rig({
  view,
  kind,
  walk,
  axis,
  labels,
  nodes,
}: {
  view: View;
  kind: 'hill' | 'vectors';
  walk: number;
  axis: 'east' | 'north';
  labels: Label[];
  nodes: React.RefObject<Map<string, HTMLSpanElement>>;
}) {
  const { camera, gl, size, invalidate } = useThree(),
    controls = useMemo(() => new OrbitControls(camera), [camera]);
  useEffect(() => {
    controls.connect(gl.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.12;
    controls.minDistance = 3;
    controls.maxDistance = 30;
    controls.enablePan = true;
    const update = () => invalidate();
    controls.addEventListener('change', update);
    return () => {
      controls.removeEventListener('change', update);
      controls.dispose();
    };
  }, [controls, gl, invalidate]);
  useEffect(() => {
    const x = axis === 'east' ? walk : 0,
      y = axis === 'north' ? walk : 0;
    camera.up.set(0, 1, 0);
    controls.enabled = view !== 'walker';
    if (kind === 'hill' && view === 'walker') {
      const here = world([x, y, hill(x, y) - 100]),
        ahead = world([
          x + (axis === 'east' ? 2 : 0),
          y + (axis === 'north' ? 2 : 0),
          hill(x + (axis === 'east' ? 2 : 0), y + (axis === 'north' ? 2 : 0)) - 100 + 0.6,
        ]);
      camera.position.set(
        here[0] - (axis === 'east' ? 1 : 0),
        here[1] + 1.7,
        here[2] + (axis === 'north' ? 1 : 0),
      );
      controls.target.set(...ahead);
    } else if (kind === 'hill') {
      camera.position.set(...((view === 'overhead' ? [2, 17, -2.001] : [-8, 12, 10]) as V3));
      controls.target.set(2, 2, -2);
      if (view === 'overhead') camera.up.set(0, 0, -1);
    } else {
      camera.position.set(
        ...({
          oblique: [6.5, 5, 7.5],
          overhead: [0.4, 11, 0.001],
          edge: [8, 0, 0],
          walker: [6.5, 5, 7.5],
        }[view] as V3),
      );
      controls.target.set(0.4, view === 'edge' ? 0 : 0.45, 0);
      if (view === 'overhead') camera.up.set(0, 0, -1);
    }
    camera.lookAt(controls.target);
    controls.update();
    invalidate();
  }, [view, kind, kind === 'hill' ? walk : 0, axis, camera, controls, invalidate]);
  useFrame(() => {
    if (controls.enabled && controls.update()) invalidate();
    for (const label of labels) {
      const node = nodes.current?.get(label.id);
      if (!node) continue;
      const p = new Vector3(...world(label.point)).project(camera);
      node.style.left = `${Math.max(12, Math.min(size.width - 85, ((p.x + 1) * size.width) / 2 + 8))}px`;
      node.style.top = `${Math.max(15, Math.min(size.height - 32, ((1 - p.y) * size.height) / 2 - 31))}px`;
      node.style.visibility = Math.abs(p.z) > 1 ? 'hidden' : 'visible';
    }
    gl.domElement.dataset.rendered = 'true';
  });
  return null;
}
export default function Space({
  kind = 'vectors',
  v = [0.5, 1.5, 0],
  reverse = false,
  showU = true,
  showV = true,
  plane = true,
  sheet = false,
  normal = true,
  tiles = false,
  axes = false,
  candidate,
  view: controlled,
  walk = 0,
  axis = 'east',
  caption,
}: SpaceProps) {
  const [local, setLocal] = useState<View>('oblique'),
    [ready, setReady] = useState(false),
    view = controlled ?? local,
    norm = cross([2, 0, 0], v).map((x) => (reverse ? -x : x)) as V3,
    nodes = useRef(new Map<string, HTMLSpanElement>()),
    x = axis === 'east' ? walk : 0,
    y = axis === 'north' ? walk : 0;
  const labels: Label[] =
    kind === 'hill'
      ? [
          { id: 'start', text: 'Start · 100 m', point: [0, 0, 0.1], color: '#f7f3de' },
          {
            id: 'you',
            text: 'You are here',
            point: [x, y, hill(x, y) - 100 + 0.25],
            color: '#ffe1a1',
          },
        ]
      : [
          ...(showU ? [{ id: 'u', text: 'u', point: [2, 0, 0] as V3, color: '#6dd5bd' }] : []),
          ...(showV ? [{ id: 'v', text: 'v', point: v, color: '#f0bd76' }] : []),
          ...(normal
            ? [
                {
                  id: 'n',
                  text: Math.hypot(...norm) < 1e-8 ? 'result = 0' : reverse ? 'v × u' : 'u × v',
                  point: norm,
                  color: '#f2a3c3',
                },
              ]
            : []),
          ...(candidate
            ? [{ id: 'candidate', text: 'candidate', point: candidate, color: '#d0c1ff' }]
            : []),
        ];
  return (
    <div className={`ex-space ${kind === 'hill' ? 'hill' : ''}`}>
      <div className="ex-camera" role="group" aria-label="Spatial viewpoint">
        {(kind === 'hill'
          ? [
              ['oblique', 'See the landscape'],
              ['overhead', 'Map view'],
              ['walker', 'Stand here'],
            ]
          : [
              ['oblique', 'Turn the model'],
              ['overhead', 'Look from above'],
              ['edge', 'Look along the plane'],
            ]
        ).map(([id, label]) => (
          <button
            key={id}
            aria-pressed={view === id}
            onClick={() => setLocal(id as View)}
            disabled={!!controlled}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="ex-webgl">
        <Boundary>
          <Canvas
            shadows
            frameloop="demand"
            dpr={[1, 1.5]}
            camera={{
              position: kind === 'hill' ? [-8, 12, 10] : [6.5, 5, 7.5],
              fov: 43,
              near: 0.1,
              far: 100,
            }}
            gl={{ antialias: true, alpha: false }}
            onCreated={({ gl }) => {
              gl.domElement.setAttribute('role', 'img');
              gl.domElement.setAttribute(
                'aria-label',
                kind === 'hill'
                  ? 'A three-dimensional hillside with a walking path'
                  : 'Spatial model of the vectors introduced in this frame',
              );
              setReady(true);
            }}
            fallback={
              <div className="ex-space-fallback">
                The flat view and measurements remain available when WebGL is unavailable.
              </div>
            }
          >
            <color attach="background" args={[kind === 'hill' ? '#e9eee2' : '#142832']} />
            <ambientLight intensity={1.25} />
            <hemisphereLight args={['#f1f6ff', '#77694e', 1.4]} />
            <directionalLight position={[4, 10, 6]} intensity={2.5} castShadow />
            <directionalLight position={[-5, 2, -5]} color="#b2dbef" intensity={1.4} />
            <Rig view={view} kind={kind} walk={walk} axis={axis} labels={labels} nodes={nodes} />
            {kind === 'hill' ? (
              <Terrain walk={walk} axis={axis} />
            ) : (
              <>
                <gridHelper
                  args={[8, 16, '#41606b', '#2b414b']}
                  material-transparent
                  material-opacity={0.55}
                />
                {axes && (
                  <>
                    <Arrow end={[3.1, 0, 0]} color="#78909a" opacity={0.5} />
                    <Arrow end={[0, 3.1, 0]} color="#78909a" opacity={0.5} />
                    <Arrow end={[0, 0, 3.8]} color="#78909a" opacity={0.5} />
                  </>
                )}
                {sheet && (
                  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.005, 0]}>
                    <planeGeometry args={[6, 6]} />
                    <meshBasicMaterial
                      color="#74d5c9"
                      transparent
                      opacity={0.13}
                      side={DoubleSide}
                      depthWrite={false}
                    />
                  </mesh>
                )}
                {plane && <Plane v={v} tiles={tiles} />}
                <mesh>
                  <sphereGeometry args={[0.06, 16, 16]} />
                  <meshStandardMaterial color="#eef5e7" />
                </mesh>
                {showU && <Arrow end={[2, 0, 0]} color="#6dd5bd" />}
                {showV && <Arrow end={v} color="#f0bd76" />}
                {normal && <Arrow end={norm} color="#f2a3c3" />}
                {normal && <RightAngles v={v} normal={norm} />}
                {candidate && <Arrow end={candidate} color="#c6b2ff" opacity={0.72} />}
              </>
            )}
          </Canvas>
        </Boundary>
        <div className="ex-space-labels" hidden={!ready}>
          {labels.map((label) => (
            <span
              key={label.id}
              ref={(node) => {
                if (node) nodes.current.set(label.id, node);
                else nodes.current.delete(label.id);
              }}
              style={{ color: label.color, borderColor: label.color }}
            >
              {label.text}
            </span>
          ))}
        </div>
        <div className="ex-orbit-hint">
          {view === 'walker'
            ? 'Move with the walking control below.'
            : 'Drag to turn · scroll to move closer'}
        </div>
      </div>
      {caption && <p className="ex-space-caption">{caption}</p>}
    </div>
  );
}
