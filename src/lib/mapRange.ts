export default function mapRange(
  value: number,
  inMin: number,
  inMax: number,
  outMin: number,
  outMax: number,
  clamp = true
) {
  if (inMax === inMin) return outMin;
  const t = (value - inMin) / (inMax - inMin);
  const unclamped = outMin + (outMax - outMin) * t;
  if (!clamp) return unclamped;
  const min = Math.min(outMin, outMax);
  const max = Math.max(outMin, outMax);
  return Math.min(Math.max(unclamped, min), max);
}
