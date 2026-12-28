// Exponential approach to a fixed target. dt is in seconds, rate in 1/s.
export function damp(value, target, rate, dt) {
  return value + (target - value) * (1 - Math.exp(-dt * rate));
}

// Changes the simulation delta for a fixed number of updates, never the
// scheduler or wall clock. Overlapping requests keep the longer remainder.
export function createStepTimer(normal, temporary) {
  if (![normal, temporary].every(x => Number.isFinite(x) && x >= 0) || normal === 0)
    throw new RangeError('Expected positive normal and nonnegative temporary steps');
  let remaining = 0;
  return {
    extend(steps) {
      if (!Number.isSafeInteger(steps) || steps < 0) throw new RangeError('Invalid step count');
      remaining = Math.max(remaining, steps);
    },
    next() {
      if (!remaining) return normal;
      remaining--;
      return temporary;
    },
    reset() { remaining = 0; }
  };
}

// Gamepad access can be blocked or the controller may disconnect mid-call.
export function pulse(duration, strongMagnitude, weakMagnitude = strongMagnitude, device = globalThis.navigator) {
  try {
    const pad = Array.from(device?.getGamepads?.() ?? []).find(p => p?.vibrationActuator);
    pad?.vibrationActuator.playEffect?.('dual-rumble', {
      duration, strongMagnitude, weakMagnitude
    })?.catch(() => {});
  } catch { /* Optional hardware */ }
}
