import { fractal, noise } from './noise.js';

export function initialHeight(x, z, seed) {
  const elevation = Math.max(0, Math.min(1, (fractal(x / 1050, z / 1050, seed, 5) + 0.32) * 1.25));
  const ridge = Math.max(0, 1 - Math.abs(noise(x / 300, z / 300, seed + 101)));
  const distance = Math.hypot(x, z);
  const clearance = Math.max(0, Math.min(1, (distance - 140) / 360));
  const mountain = 1100 * Math.pow(elevation, 2.7) * (0.72 + 0.28 * ridge * ridge);
  const rollingGround = 60 * fractal(x / 350, z / 350, seed + 211, 4);
  return -180 + rollingGround + mountain * clearance * clearance * (3 - 2 * clearance);
}

export class PerlinTerrain {
  constructor(seed) {
    this.seed = seed;
  }

  height(x, z) {
    return initialHeight(x, z, this.seed);
  }
}
