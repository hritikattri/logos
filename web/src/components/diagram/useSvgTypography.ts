import { useEffect, useRef, useState } from 'react';
/** Keep SVG labels at reading size when a fixed coordinate viewBox scales down. */
export function useSvgTypography(viewBoxWidth: number, pixels = 14) {
  const ref = useRef<SVGSVGElement>(null),
    [size, setSize] = useState(pixels);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const measure = () => {
      const width = node.getBoundingClientRect().width;
      if (width > 0) setSize((pixels * viewBoxWidth) / width);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    measure();
    return () => observer.disconnect();
  }, [viewBoxWidth, pixels]);
  return { ref, style: { '--svg-label-size': `${size}px` } as React.CSSProperties };
}
