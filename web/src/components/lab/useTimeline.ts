import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { useAnimationFrame, useMotionValue, useMotionValueEvent } from 'motion/react';
const motionQuery = '(prefers-reduced-motion: reduce)';
function subscribeMotion(callback: () => void) {
  const media = matchMedia(motionQuery);
  media.addEventListener('change', callback);
  return () => media.removeEventListener('change', callback);
}
export function useTimeline(
  initial: number,
  onCommit: (value: number) => void,
  options: { max?: number; millisecondsPerStep?: number } = {},
) {
  const max = options.max ?? 2,
    millisecondsPerStep = options.millisecondsPerStep ?? 2200;
  const value = useMotionValue(initial),
    [progress, setProgress] = useState(initial),
    [playing, setPlaying] = useState(false),
    running = useRef(false),
    commit = useRef(onCommit),
    reduced = useSyncExternalStore(
      subscribeMotion,
      () => matchMedia(motionQuery).matches,
      () => false,
    );
  commit.current = onCommit;
  useMotionValueEvent(value, 'change', setProgress);
  useEffect(() => {
    if (!running.current) value.set(initial);
  }, [initial, value]);
  function seek(next: number) {
    running.current = false;
    setPlaying(false);
    const bounded = Math.max(0, Math.min(max, next));
    value.set(bounded);
    commit.current(bounded);
  }
  function pause() {
    running.current = false;
    setPlaying(false);
    commit.current(value.get());
  }
  function play() {
    if (reduced) {
      seek(Math.min(max, Math.floor(value.get()) + 1));
      return;
    }
    if (value.get() >= max) value.set(0);
    running.current = true;
    setPlaying(true);
  }
  useEffect(() => {
    if (reduced && running.current) pause();
  }, [reduced]);
  useAnimationFrame((_time, delta) => {
    if (!running.current) return;
    const before = value.get(),
      next = Math.min(max, before + Math.min(delta, 64) / millisecondsPerStep);
    value.set(next);
    if (next >= max) pause();
    else if (Math.floor(before) < Math.floor(next)) commit.current(Math.floor(next));
  });
  useEffect(() => {
    const stop = () => {
      if (document.hidden && running.current) pause();
    };
    document.addEventListener('visibilitychange', stop);
    return () => {
      running.current = false;
      document.removeEventListener('visibilitychange', stop);
    };
  }, []);
  return { progress, playing, reduced, seek, pause, play };
}
