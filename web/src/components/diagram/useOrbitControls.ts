import { useEffect, useMemo } from 'react';
import { useThree } from '@react-three/fiber';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
export function useOrbitControls({
  damping = false,
  minDistance = 0,
  maxDistance = Infinity,
} = {}) {
  const { camera, gl, invalidate } = useThree();
  const controls = useMemo(() => new OrbitControls(camera), [camera]);
  useEffect(() => {
    controls.connect(gl.domElement);
    controls.enableDamping = damping;
    controls.dampingFactor = 0.12;
    controls.minDistance = minDistance;
    controls.maxDistance = maxDistance;
    const redraw = () => invalidate();
    controls.addEventListener('change', redraw);
    return () => {
      controls.removeEventListener('change', redraw);
      controls.dispose();
    };
  }, [controls, damping, minDistance, maxDistance, gl, invalidate]);
  return controls;
}
