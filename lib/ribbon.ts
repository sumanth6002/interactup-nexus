export function ribbonPath(left = 0, right = 400, center = 38, amplitude = 29) {
  const point = (x: number, y = 0) => `${(left + (right - left) * x).toFixed(2)} ${(center + amplitude * y).toFixed(2)}`;
  return `M${point(0)} C${point(.18)} ${point(.22, -.84)} ${point(.39, -.84)} S${point(.61, .66)} ${point(.75, .66)} S${point(.91)} ${point(1)}`;
}
