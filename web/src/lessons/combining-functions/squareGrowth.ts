// Lengths in cm, time in seconds. Keep exact model values until display.
export function squareGrowth(seconds: number, heightFixed = false, side = 3) {
  const dx = 2 * seconds,
    dy = heightFixed ? 0 : dx;
  const right = side * dx,
    top = side * dy,
    corner = dx * dy;
  const gain = right + top + corner;
  return {
    side,
    seconds,
    dx,
    dy,
    right,
    top,
    corner,
    gain,
    rate: gain / seconds,
    areaPerCm: gain / dx,
    cmPerSecond: dx / seconds,
  };
}
export const decimal = (n: number) => String(Number(n.toFixed(7)));
