export function randomAt(x, z, seed) {
  let value = Math.imul(x | 0, 374761393) + Math.imul(z | 0, 668265263) + Math.imul(seed | 0, 1442695041);
  value = Math.imul(value ^ (value >>> 13), 1274126177);
  return ((value ^ (value >>> 16)) >>> 0) / 4294967296;
}

const smooth = (t) => t * t * t * (t * (t * 6 - 15) + 10);
const mix = (a, b, t) => a + (b - a) * t;
const gradients = [
  [1, 0], [-1, 0], [0, 1], [0, -1],
  [Math.SQRT1_2, Math.SQRT1_2], [-Math.SQRT1_2, Math.SQRT1_2],
  [Math.SQRT1_2, -Math.SQRT1_2], [-Math.SQRT1_2, -Math.SQRT1_2]
];

function gradientDot(ix, iz, x, z, seed) {
  const gradient = gradients[Math.floor(randomAt(ix, iz, seed) * gradients.length)];
  return gradient[0] * x + gradient[1] * z;
}

export function noise(x, z, seed) {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const dx = x - ix;
  const dz = z - iz;
  const a = gradientDot(ix, iz, dx, dz, seed);
  const b = gradientDot(ix + 1, iz, dx - 1, dz, seed);
  const c = gradientDot(ix, iz + 1, dx, dz - 1, seed);
  const d = gradientDot(ix + 1, iz + 1, dx - 1, dz - 1, seed);
  const tx = smooth(dx);
  const tz = smooth(dz);
  return mix(mix(a, b, tx), mix(c, d, tx), tz) * Math.SQRT2;
}

export function fractal(x, z, seed, octaves = 4) {
  let value = 0;
  let amplitude = 1;
  let total = 0;
  for (let i = 0; i < octaves; i += 1) {
    value += noise(x, z, seed + i * 19) * amplitude;
    total += amplitude;
    x *= 2;
    z *= 2;
    amplitude *= 0.5;
  }
  return value / total;
}
