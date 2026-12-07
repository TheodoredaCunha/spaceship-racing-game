import { fractal, noise } from './noise.js';

/**
 * Quantize height to reduce floating point artifacts and LOD popping.
 * Snaps height to fixed grid increments.
 */
function quantizeHeight(height, step = 2.0) {
  return Math.round(height / step) * step;
}

/**
 * Smooth sharp peaks using cubic interpolation.
 * Reduces harsh terrain transitions.
 */
function smoothPeaks(height, sharpness = 0.15) {
  // Reduce extreme peaks and valleys
  if (height > 300) {
    // Smooth peaks above 300 units
    height = 300 + (height - 300) * (1 - sharpness);
  }
  if (height < -100) {
    // Smooth valleys below -100 units
    height = -100 + (height + 100) * (1 - sharpness);
  }
  return height;
}

export function initialHeight(x, z, seed) {
  const elevation = Math.max(0, Math.min(1, (fractal(x / 1050, z / 1050, seed, 5) + 0.32) * 1.25));
  const ridge = Math.max(0, 1 - Math.abs(noise(x / 300, z / 300, seed + 101)));
  const distance = Math.hypot(x, z);
  const clearance = Math.max(0, Math.min(1, (distance - 140) / 360));
  const mountain = 1100 * Math.pow(elevation, 2.7) * (0.72 + 0.28 * ridge * ridge);
  const rollingGround = 60 * fractal(x / 350, z / 350, seed + 211, 4);
  
  let height = -180 + rollingGround + mountain * clearance * clearance * (3 - 2 * clearance);
  
  // Apply smoothing to reduce sharp peaks
  height = smoothPeaks(height, 0.12);
  
  // Quantize to prevent floating point artifacts (LOD popping)
  height = quantizeHeight(height, 4.0);
  
  return height;
}

export class PerlinTerrain {
  constructor(seed) {
    this.seed = seed;
  }

  height(x, z) {
    return initialHeight(x, z, this.seed);
  }
}
