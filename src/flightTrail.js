export const TRAIL_LIFETIME = 2.5;
export const TRAIL_MAX_POINTS = 64;

export function updateTrail(history, position, side, now) {
  const points = history.points;
  while (points.length && now - points[0].time >= TRAIL_LIFETIME) points.shift();

  let last = points[points.length - 1];
  if (last && Math.hypot(position.x - last.x, position.y - last.y, position.z - last.z) > 200) {
    points.length = 0;
    history.lastTime = -Infinity;
    last = undefined;
  }
  const distance = last ? Math.hypot(position.x - last.x, position.y - last.y, position.z - last.z) : Infinity;
  if (now - history.lastTime >= 0.04 && distance >= 0.2) {
    points.push({
      x: position.x, y: position.y, z: position.z,
      sideX: side.x, sideY: side.y, sideZ: side.z, time: now
    });
    if (points.length > TRAIL_MAX_POINTS) points.shift();
    history.lastTime = now;
  }
  return points;
}
