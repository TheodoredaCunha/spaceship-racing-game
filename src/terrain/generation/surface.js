const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

export function sampleSurface(terrain, x, z) {
  const height = terrain.height(x, z);
  const gx = (terrain.height(x + 8, z) - terrain.height(x - 8, z)) / 16;
  const gz = (terrain.height(x, z + 8) - terrain.height(x, z - 8)) / 16;
  const length = Math.hypot(gx, 1, gz);
  const nx = -gx / length;
  const ny = 1 / length;
  const nz = -gz / length;
  return {
    height, nx, ny, nz,
    slope: 1 - ny,
    sunlight: clamp(nx * 0.52 + ny * 0.78 + nz * 0.32, 0, 1)
  };
}
