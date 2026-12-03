// Keep numeric substitutions legible without interpreting model prose as TeX.
export function equation(parts: TemplateStringsArray, ...values: number[]): string {
  return parts.raw.reduce((tex, part, i) => {
    if (i === 0) return part;
    const value = values[i - 1];
    const [digits, exponent] = Number(Math.abs(value).toPrecision(15)).toString().split('e');
    const magnitude = exponent ? `${digits}\\times 10^{${Number(exponent)}}` : digits;
    return tex + (value < 0 ? `(-${magnitude})` : magnitude) + part;
  }, '');
}
