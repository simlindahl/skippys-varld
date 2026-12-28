// Synchronous, fixed-size simulation steps with optional render interpolation.
// Drop excess time after a stall to prevent runaway catch-up on slow devices.
export function createLoop({update, render = () => {}, hz = 60, maxSteps = 5, clock = globalThis}) {
  if (!Number.isFinite(hz) || hz <= 0 || !Number.isSafeInteger(maxSteps) || maxSteps < 1)
    throw new RangeError('Expected positive hz and a positive integer maxSteps');

  const dt = 1 / hz;
  let request = null, previous, ticks, generation = 0;

  function frame(now) {
    const current = generation;
    if (previous !== undefined) {
      ticks += Math.min(maxSteps, Math.max(0, now - previous) * hz / 1000);
    }
    previous = now;
    // Allow for floating point drift around exact multiples of dt.
    while (ticks >= 1 - 1e-10) {
      ticks = Math.max(0, ticks - 1);
      update(dt);
      if (current !== generation) return;
    }
    render(ticks);
    if (current === generation) request = clock.requestAnimationFrame(frame);
  }

  return {
    start() {
      if (request !== null) return;
      previous = undefined;
      ticks = 0;
      request = clock.requestAnimationFrame(frame);
    },
    stop() {
      generation++;
      if (request !== null) clock.cancelAnimationFrame(request);
      request = null;
    }
  };
}
