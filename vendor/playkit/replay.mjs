// A path consists of [tick, x, y, state] rows. The caller owns the clock,
// coordinate precision, discrete state encoding and persistence.
export function createRecorder({maxTick, maxStep, errorSquared, windowSize = 96}) {
  if (!Number.isSafeInteger(maxTick) || maxTick < 1 ||
      !Number.isFinite(maxStep) || maxStep <= 0 ||
      !Number.isFinite(errorSquared) || errorSquared < 0 ||
      !Number.isSafeInteger(windowSize) || windowSize < 2)
    throw new RangeError('Invalid recording limits');
  const path = [], segment = [];
  let expired = false;

  function sample(t, x, y, state = 0) {
    if (expired) return;
    if (t > maxTick) {
      expired = true;
      path.length = segment.length = 0;
      return;
    }
    const last = segment.at(-1);
    if (last && t <= last[0]) return;
    const row = [t,x,y,state];
    if (!validRow(row)) throw new RangeError('Invalid sample');
    const first = segment[0];
    if (!last) path.push(row);
    else if (state !== last[3] || Math.abs(x-last[1]) > maxStep || Math.abs(y-last[2]) > maxStep) {
      // Retain both sides of discontinuities.
      if (last !== path.at(-1)) path.push(last);
      path.push(row);
      segment.length = 0;
    } else if (segment.length >= windowSize || segment.some(([u,px,py]) => {
      const k = (u-first[0])/(t-first[0]);
      const dx = px-first[1]-k*(x-first[1]), dy = py-first[2]-k*(y-first[2]);
      return dx*dx+dy*dy > errorSquared;
    })) {
      path.push(last);
      segment.length = 0;
      segment.push(last);
    }
    segment.push(row);
  }

  function snapshot() {
    if (expired || !path.length) return null;
    const rows = path.map(row => row.slice());
    const last = segment.at(-1);
    if (last !== path.at(-1)) rows.push(last.slice());
    return rows;
  }
  return {sample, snapshot};
}

function validRow(row) {
  return Array.isArray(row) && row.length === 4 && Number.isSafeInteger(row[0]) &&
    row[0] >= 0 && Number.isFinite(row[1]) && Number.isFinite(row[2]) && Number.isSafeInteger(row[3]);
}

// Treat the path as immutable. Forward playback advances a cursor. Seeking
// backwards also works. At interior boundaries use the outgoing segment.
export function createPlayback(path) {
  if (!Array.isArray(path) || path.length < 2) return null;
  for (let i=0;i<path.length;i++)
    if (!validRow(path[i]) || (i && path[i][0] <= path[i-1][0])) return null;
  let index = 0;
  return function at(t) {
    if (!Number.isFinite(t) || t < path[0][0] || t > path.at(-1)[0]) return null;
    while (index && path[index][0] > t) index--;
    while (index+2 < path.length && path[index+1][0] <= t) index++;
    const [a,x,y,state] = path[index], [b,x1,y1,next] = path[index+1];
    const ticks = b-a, dx = x1-x, dy = y1-y, k = (t-a)/ticks;
    return {x:x+dx*k, y:y+dy*k, state:t===b ? next : state, dx, dy, ticks};
  };
}
