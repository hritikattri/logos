import { useLearningValue } from './state';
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
import { useOrbitControls } from '../diagram/useOrbitControls';
import type { MutableRefObject, RefObject } from 'react';
import type { V3, Selection } from './spatialMath';
import { cross, toWorld, surface, surfaceSlope, palette } from './spatialMath';

export type View = 'orbit' | 'top' | 'front' | 'side';
export type Projection = 'perspective' | 'parallel';
class SpatialBoundary extends Component<
  { children: ReactNode; onFailure: () => void },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onFailure();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
type Label = { id: string; text: string; point: V3; color: string };
function Stroke({
  points,
  color,
  opacity = 1,
  dashed = false,
}: {
  points: V3[];
  color: string;
  opacity?: number;
  dashed?: boolean;
}) {
  const object = useMemo(() => {
    const geometry = new BufferGeometry().setFromPoints(
      points.map((p) => new Vector3(...toWorld(p))),
    );
    return geometry;
  }, [points]);
  useEffect(() => () => object.dispose(), [object]);
  // A line primitive keeps mathematical paths in world units.
  return (
    <lineSegments geometry={object}>
      {dashed ? (
        <lineDashedMaterial
          color={color}
          transparent
          opacity={opacity}
          dashSize={0.08}
          gapSize={0.05}
        />
      ) : (
        <lineBasicMaterial color={color} transparent opacity={opacity} />
      )}
    </lineSegments>
  );
}
function Path({ points, color, opacity = 1 }: { points: V3[]; color: string; opacity?: number }) {
  const segments = useMemo(() => points.slice(1).flatMap((p, i) => [points[i], p]), [points]);
  return <Stroke points={segments} color={color} opacity={opacity} />;
}
function SolidArrow({
  end,
  color,
  opacity = 1,
  onSelect,
}: {
  end: V3;
  color: string;
  opacity?: number;
  onSelect?: () => void;
}) {
  const world = new Vector3(...toWorld(end)),
    length = world.length(),
    head = Math.min(0.25, length * 0.3),
    shaft = Math.max(0, length - head);
  if (length < 1e-8)
    return (
      <mesh onClick={onSelect}>
        <sphereGeometry args={[0.06, 16, 16]} />
        <meshStandardMaterial color={color} />
      </mesh>
    );
  const q = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), world.clone().normalize());
  if (length < 1e-7) return null;
  return (
    <group
      quaternion={q}
      onClick={(e) => {
        e.stopPropagation();
        onSelect?.();
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        if (onSelect) document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = '';
      }}
    >
      <mesh position={[0, shaft / 2, 0]} castShadow>
        <cylinderGeometry args={[0.035, 0.035, shaft, 16]} />
        <meshStandardMaterial
          color={color}
          roughness={0.35}
          metalness={0.12}
          transparent={opacity < 1}
          opacity={opacity}
        />
      </mesh>
      <mesh position={[0, shaft + head / 2, 0]} castShadow>
        <coneGeometry args={[0.105, head, 24]} />
        <meshStandardMaterial
          color={color}
          roughness={0.35}
          metalness={0.12}
          transparent={opacity < 1}
          opacity={opacity}
        />
      </mesh>
    </group>
  );
}
function Quad({ points, color, opacity }: { points: V3[]; color: string; opacity: number }) {
  const geometry = useMemo(() => {
    const g = new BufferGeometry();
    g.setAttribute(
      'position',
      new Float32BufferAttribute(
        [points[0], points[1], points[2], points[0], points[2], points[3]].flatMap((p) =>
          toWorld(p),
        ),
        3,
      ),
    );
    g.computeVertexNormals();
    return g;
  }, [points]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <mesh geometry={geometry}>
      <meshStandardMaterial
        color={color}
        transparent
        opacity={opacity}
        side={DoubleSide}
        depthWrite={false}
        roughness={0.6}
      />
    </mesh>
  );
}
function Floor({ dark, axes = true }: { dark: boolean; axes?: boolean }) {
  const level = dark ? -0.65 : -2.1;
  return (
    <>
      {!dark && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, level, 0]} receiveShadow>
          <planeGeometry args={[100, 100]} />
          <meshStandardMaterial color={dark ? '#14232e' : '#f0ede4'} roughness={1} />
        </mesh>
      )}
      <gridHelper
        args={[8, 16, dark ? '#3d5661' : '#b4b9b1', dark ? '#273c47' : '#d2d4cb']}
        position={[0, 0.005, 0]}
        material-transparent
        material-opacity={dark ? 0.65 : 0.35}
      />
      {axes && (
        <>
          <SolidArrow end={[3.1, 0, 0]} color={dark ? '#768894' : '#8d9e96'} opacity={0.6} />
          <SolidArrow end={[0, 3.1, 0]} color={dark ? '#768894' : '#8d9e96'} opacity={0.6} />
          <SolidArrow end={[0, 0, 3.7]} color={dark ? '#768894' : '#8d9e96'} opacity={0.6} />
        </>
      )}
      <mesh>
        <sphereGeometry args={[0.07, 16, 16]} />
        <meshStandardMaterial color={dark ? '#d9e2db' : '#415d52'} />
      </mesh>
    </>
  );
}
function CameraRig({
  view,
  labels,
  elements,
  gizmo,
  kind,
}: {
  view: View;
  labels: Label[];
  elements: MutableRefObject<Map<string, HTMLElement>>;
  gizmo: RefObject<SVGSVGElement | null>;
  kind: 'vectors' | 'surface';
}) {
  const { camera, gl, invalidate, size } = useThree();
  useEffect(
    () => () => {
      document.body.style.cursor = '';
    },
    [],
  );
  const controls = useOrbitControls({ damping: true, minDistance: 4, maxDistance: 19 });
  useEffect(() => {
    const y = kind === 'vectors' ? 1.1 : 0;
    camera.up.set(0, 1, 0);
    const positions: Record<View, V3> = {
      orbit: kind === 'vectors' ? [6.5, 5, 7.5] : [7.5, 5.3, 8],
      top: [0, 11, 0.001],
      front: [0, y, 11],
      side: [11, y, 0],
    };
    if (view === 'top') camera.up.set(0, 0, -1);
    camera.position.set(...positions[view]);
    controls.target.set(0, y, 0);
    controls.update();
    invalidate();
  }, [view, camera, controls, invalidate, kind]);
  useFrame(() => {
    if (controls.update()) invalidate();
    for (const label of labels) {
      const node = elements.current.get(label.id);
      if (!node) continue;
      const p = new Vector3(...toWorld(label.point)).project(camera);
      node.style.left = `${Math.max(26, Math.min(size.width - 38, ((p.x + 1) * size.width) / 2))}px`;
      node.style.top = `${Math.max(28, Math.min(size.height - 35, ((1 - p.y) * size.height) / 2))}px`;
      node.style.visibility = p.z > 1 || p.z < -1 ? 'hidden' : 'visible';
    }
    const inverse = camera.quaternion.clone().invert();
    for (const [id, point] of [
      ['x', [1, 0, 0]],
      ['y', [0, 1, 0]],
      ['z', [0, 0, 1]],
    ] as [string, V3][]) {
      const p = new Vector3(...toWorld(point)).applyQuaternion(inverse);
      const line = gizmo.current?.querySelector(`[data-axis="${id}"]`),
        text = gizmo.current?.querySelector(`[data-axis-label="${id}"]`);
      line?.setAttribute('x2', String(40 + p.x * 25));
      line?.setAttribute('y2', String(40 - p.y * 25));
      text?.setAttribute('x', String(40 + p.x * 34));
      text?.setAttribute('y', String(44 - p.y * 34));
    }
    gl.domElement.dataset.rendered = 'true';
  });
  return null;
}
function VectorScene({
  tilt,
  second,
  target,
  selection,
  onSelect,
  reveal = 3,
  reverse = false,
}: {
  reveal?: number;
  reverse?: boolean;
  tilt: number;
  second?: V3;
  target?: V3;
  selection: Selection;
  onSelect: (id: Selection) => void;
}) {
  const u: V3 = [2, 0, 0],
    v: V3 = second ?? [0.6, 1.6, tilt],
    n = cross(u, v).map((x) => (reverse ? -x : x)) as V3,
    sum = u.map((x, i) => x + v[i]) as V3;
  const alpha = (id: Selection) => (!selection || selection === id ? 1 : 0.22);
  return (
    <>
      <Floor dark axes={false} />
      {target && <SolidArrow end={target} color="#c7c6ff" opacity={0.45} />}
      {reveal >= 2 && (
        <>
          {' '}
          <Quad points={[[0, 0, 0], u, sum, v]} color={palette.teal} opacity={0.24} />
          <Path points={[[0, 0, 0], u, sum, v, [0, 0, 0]]} color={palette.teal} opacity={0.8} />
          {Array.from({ length: 5 }, (_, i) => {
            const t = i / 4;
            return (
              <group key={i}>
                <Path
                  points={[
                    [u[0] * t, 0, 0],
                    [u[0] * t + v[0], v[1], v[2]],
                  ]}
                  color={palette.teal}
                  opacity={0.25}
                />
                <Path
                  points={[
                    [v[0] * t, v[1] * t, v[2] * t],
                    [v[0] * t + u[0], v[1] * t, v[2] * t],
                  ]}
                  color={palette.teal}
                  opacity={0.25}
                />
              </group>
            );
          })}
        </>
      )}
      {(reveal >= 3 ? [v, n] : reveal >= 1 ? [v] : []).map((p, i) => (
        <Path
          key={i}
          points={[p, [p[0], p[1], 0]]}
          color={i ? palette.rose : palette.amber}
          opacity={0.4}
        />
      ))}
      <SolidArrow
        end={u}
        color={palette.teal}
        opacity={alpha('u')}
        onSelect={() => onSelect('u')}
      />
      {reveal >= 1 && (
        <SolidArrow
          end={v}
          color={palette.amber}
          opacity={alpha('v')}
          onSelect={() => onSelect('v')}
        />
      )}
      {reveal >= 3 && (
        <SolidArrow
          end={n}
          color={palette.rose}
          opacity={alpha('normal')}
          onSelect={() => onSelect('normal')}
        />
      )}
    </>
  );
}
function SurfaceScene({ x, y }: { x: number; y: number }) {
  const geometry = useMemo(() => {
    const points: number[] = [],
      colors: number[] = [],
      indices: number[] = [],
      count = 48,
      extent = 2.6;
    for (let j = 0; j <= count; j++)
      for (let i = 0; i <= count; i++) {
        const a = -extent + (2 * extent * i) / count,
          b = -extent + (2 * extent * j) / count,
          z = surface(a, b);
        points.push(...toWorld([a, b, z]));
        const low = new Color('#639eb1'),
          high = new Color('#d6bf8e'),
          color = low.lerp(high, (z + 1.9) / 3.8);
        colors.push(color.r, color.g, color.b);
        if (i < count && j < count) {
          const n = j * (count + 1) + i;
          indices.push(n, n + 1, n + count + 2, n, n + count + 2, n + count + 1);
        }
      }
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(points, 3));
    g.setAttribute('color', new Float32BufferAttribute(colors, 3));
    g.setIndex(indices);
    g.computeVertexNormals();
    return g;
  }, []);
  useEffect(() => () => geometry.dispose(), [geometry]);
  const slice: V3[] = Array.from({ length: 100 }, (_, i) => {
    const a = -2.6 + (5.2 * i) / 99;
    return [a, y, surface(a, y)];
  });
  const height = surface(x, y),
    slope = surfaceSlope(x);
  return (
    <>
      <Floor dark={false} />
      <mesh geometry={geometry} castShadow receiveShadow>
        <meshStandardMaterial vertexColors side={DoubleSide} roughness={0.68} metalness={0.03} />
      </mesh>
      {Array.from({ length: 13 }, (_, i) => {
        const a = -2.6 + (5.2 * i) / 12;
        return (
          <group key={i}>
            <Path
              points={Array.from({ length: 61 }, (_, j) => {
                const b = -2.6 + (5.2 * j) / 60;
                return [a, b, surface(a, b) + 0.006] as V3;
              })}
              color="#2d5964"
              opacity={0.25}
            />
            <Path
              points={Array.from({ length: 61 }, (_, j) => {
                const b = -2.6 + (5.2 * j) / 60;
                return [b, a, surface(b, a) + 0.006] as V3;
              })}
              color="#2d5964"
              opacity={0.25}
            />
          </group>
        );
      })}
      <Quad
        points={[
          [-2.6, y, -1.7],
          [2.6, y, -1.7],
          [2.6, y, 2.3],
          [-2.6, y, 2.3],
        ]}
        color="#bc7339"
        opacity={0.15}
      />
      <Path points={slice.map((p) => [p[0], p[1], p[2] + 0.025])} color="#8e4a22" />
      <Path
        points={[
          [x - 1, y, height - slope],
          [x + 1, y, height + slope],
        ]}
        color="#9f2c5e"
      />
      <mesh position={toWorld([x, y, height + 0.045])}>
        <sphereGeometry args={[0.09, 24, 24]} />
        <meshStandardMaterial color="#fff9e6" emissive="#8b5f32" emissiveIntensity={0.15} />
      </mesh>
    </>
  );
}
export default function Spatial({
  kind,
  reveal = 3,
  reverse = false,
  tilt = 0.9,
  second,
  target,
  x = 1,
  y = 0.8,
  selection = null,
  onSelect = () => {},
}: {
  kind: 'vectors' | 'surface';
  reveal?: number;
  reverse?: boolean;
  tilt?: number;
  second?: V3;
  target?: V3;
  x?: number;
  y?: number;
  selection?: Selection;
  onSelect?: (id: Selection) => void;
}) {
  const [view, setView] = useLearningValue<View>('view', 'orbit'),
    [projection, setProjection] = useLearningValue<Projection>('projection', 'perspective');
  const elements = useRef(new Map<string, HTMLElement>()),
    gizmo = useRef<SVGSVGElement>(null);
  const [error, setError] = useState(false);
  const [ready, setReady] = useState(false);
  const labels: Label[] = useMemo(
    () =>
      kind === 'vectors'
        ? [
            { id: 'u', text: 'u', point: [2, 0, 0] as V3, color: palette.teal },
            { id: 'v', text: 'v', point: second ?? ([0.6, 1.6, tilt] as V3), color: palette.amber },
            {
              id: 'normal',
              text: reverse ? 'v × u' : 'u × v',
              point: cross([2, 0, 0], second ?? [0.6, 1.6, tilt]).map((x) =>
                reverse ? -x : x,
              ) as V3,
              color: palette.rose,
            },
          ].filter((label) => label.id === 'u' || (label.id === 'v' ? reveal >= 1 : reveal >= 3))
        : [{ id: 'point', text: 'P', point: [x, y, surface(x, y)], color: '#8f4b22' }],
    [kind, tilt, x, y, second, reveal, reverse],
  );
  return (
    <div className={`lg-spatial ${kind === 'vectors' ? 'lg-spatial-dark' : ''}`}>
      <div className="lg-camera-bar">
        <div role="group" aria-label="Camera views">
          {(['orbit', 'top', 'front', 'side'] as View[]).map((v) => (
            <button key={v} aria-pressed={view === v} onClick={() => setView(v)}>
              {{ orbit: '3D view', top: 'Top · xy', front: 'Front · xz', side: 'Side · yz' }[v]}
            </button>
          ))}
        </div>
        <details className="lesson-projection">
          <summary>Projection</summary>{' '}
          <div role="group" aria-label="Projection">
            <button
              aria-pressed={projection === 'perspective'}
              onClick={() => setProjection('perspective')}
            >
              Perspective
            </button>
            <button
              aria-pressed={projection === 'parallel'}
              onClick={() => setProjection('parallel')}
            >
              Parallel
            </button>
          </div>
        </details>
      </div>
      <div className="lg-webgl" data-testid={`${kind}-spatial`}>
        {error ? (
          <div className="lg-no-webgl">
            <h3>3D could not start on this browser.</h3>
            <p>Use the linked flat view and equations to keep exploring this model.</p>
          </div>
        ) : (
          <SpatialBoundary onFailure={() => setError(true)}>
            <Canvas
              key={projection}
              orthographic={projection === 'parallel'}
              shadows
              frameloop="demand"
              dpr={[1, 1.5]}
              gl={{
                antialias: true,
                alpha: false,
                preserveDrawingBuffer: new URLSearchParams(location.search).get('capture') === '1',
              }}
              camera={
                projection === 'parallel'
                  ? { position: [6, 5, 7], zoom: 53, near: 0.1, far: 100 }
                  : { position: [6, 5, 7], fov: 42, near: 0.1, far: 100 }
              }
              fallback={
                <div className="lg-no-webgl">WebGL is unavailable. Use the projections below.</div>
              }
              onCreated={({ gl }) => {
                setReady(true);
                gl.domElement.setAttribute(
                  'aria-label',
                  kind === 'vectors'
                    ? 'Orbitable three-dimensional cross-product diagram'
                    : 'Orbitable saddle surface with a movable cutting plane',
                );
                gl.domElement.setAttribute('role', 'img');
              }}
              onError={() => setError(true)}
            >
              <color attach="background" args={[kind === 'vectors' ? '#14232e' : '#f0ede4']} />
              <ambientLight intensity={kind === 'vectors' ? 0.95 : 1.2} />
              <hemisphereLight args={['#e1efff', '#75674a', 1.15]} />
              <directionalLight
                position={[3, 8, 5]}
                intensity={3}
                castShadow
                shadow-mapSize={[1024, 1024]}
                shadow-camera-left={-6}
                shadow-camera-right={6}
                shadow-camera-top={6}
                shadow-camera-bottom={-6}
                shadow-normalBias={0.04}
              />
              <directionalLight
                position={[-4, 2, -4]}
                intensity={1.8}
                color={kind === 'vectors' ? '#80cfe2' : '#ffffff'}
              />
              <CameraRig
                view={view}
                labels={labels}
                elements={elements}
                gizmo={gizmo}
                kind={kind}
              />
              {kind === 'vectors' ? (
                <VectorScene
                  tilt={tilt}
                  reveal={reveal}
                  reverse={reverse}
                  second={second}
                  target={target}
                  selection={selection}
                  onSelect={onSelect}
                />
              ) : (
                <SurfaceScene x={x} y={y} />
              )}
            </Canvas>
          </SpatialBoundary>
        )}
        <div className="lg-floating-labels" hidden={!ready || error}>
          {labels.map((label) =>
            kind === 'surface' ? (
              <span
                key={label.id}
                ref={(node) => {
                  if (node) elements.current.set(label.id, node);
                  else elements.current.delete(label.id);
                }}
                style={{ borderColor: label.color, color: '#6e3f23' }}
              >
                {label.text}
              </span>
            ) : (
              <button
                ref={(node) => {
                  if (node) elements.current.set(label.id, node);
                  else elements.current.delete(label.id);
                }}
                key={label.id}
                style={{
                  borderColor: label.color,
                  color: kind === 'vectors' ? label.color : '#6e3f23',
                }}
                onClick={() => onSelect(label.id as Selection)}
                aria-label={`Select ${label.text}`}
                aria-pressed={selection === label.id}
              >
                {label.text}
              </button>
            ),
          )}
        </div>
        <div className="lg-orbit-hint">
          Drag to orbit <span>·</span> Scroll to zoom
        </div>
        <svg
          ref={gizmo}
          className="lg-orientation"
          viewBox="0 0 80 80"
          role="img"
          aria-label="Camera orientation relative to the mathematical x, y, and z axes"
        >
          {['x', 'y', 'z'].map((id, i) => (
            <g
              key={id}
              stroke={['#46aaa1', '#bf8749', '#bb709a'][i]}
              fill={['#46aaa1', '#bf8749', '#bb709a'][i]}
            >
              <line x1="40" y1="40" x2="40" y2="40" data-axis={id} strokeWidth="2" />
              <text data-axis-label={id} x="40" y="40" textAnchor="middle">
                {id}
              </text>
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
}
