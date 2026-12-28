// Bind actions to KeyboardEvent.code, Gamepad button indexes, signed axes
// [index, direction, optional threshold], and elements with data-action.
// Apply touch-action: none to those elements. Sample once per simulation step.
export function createInput({root, bindings, onDisconnect = () => {}}) {
  const view = root.ownerDocument.defaultView;
  const actions = Object.entries(bindings);
  const codes = new Set(actions.flatMap(([, b]) => b.keys ?? []));
  const keys = new Set(), fingers = new Map(), controller = new Set();
  const held = new Set();
  let pressed = new Set(), released = new Set();
  let index = null, waitForNeutral = false, disposed = false;
  const listeners = new AbortController();
  const listen = (target, type, fn) =>
    target.addEventListener(type, fn, {signal: listeners.signal});

  // Keep even taps shorter than a frame. Releasing one device must not
  // cancel another device that is holding the same action.
  function sync() {
    const touch = new Set(fingers.values());
    for (const [name, binding] of actions) {
      const down = controller.has(name) || touch.has(name) ||
        binding.keys?.some(code => keys.has(code));
      if (down && !held.has(name)) {
        held.add(name);
        pressed.add(name);
      } else if (!down && held.delete(name)) {
        released.add(name);
      }
    }
  }

  listen(view, 'keydown', e => {
    if (!codes.has(e.code) || e.altKey || e.ctrlKey || e.metaKey ||
        e.target?.closest?.('input, textarea, select, [contenteditable]')) return;
    e.preventDefault();
    if (!e.repeat) {
      keys.add(e.code);
      sync();
    }
  });
  listen(view, 'keyup', e => {
    if (keys.delete(e.code)) sync();
  });
  listen(root, 'pointerdown', e => {
    const button = e.target.closest?.('[data-action]');
    if (!button || !root.contains(button) || button.disabled || e.button !== 0) return;
    e.preventDefault();
    button.setPointerCapture?.(e.pointerId);
    fingers.set(e.pointerId, button.dataset.action);
    sync();
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    listen(view, type, e => {
      if (fingers.delete(e.pointerId)) sync();
    });
  }

  function reset() {
    keys.clear();
    fingers.clear();
    controller.clear();
    pressed.clear();
    sync();
    waitForNeutral = index !== null;
  }
  listen(view, 'blur', reset);
  listen(root.ownerDocument, 'visibilitychange', () => {
    if (root.ownerDocument.hidden) reset();
  });

  function disconnect(id) {
    if (id !== index) return;
    index = null;
    waitForNeutral = true;
    controller.clear();
    sync();
    onDisconnect(id);
  }
  listen(view, 'gamepaddisconnected', e => disconnect(e.gamepad.index));

  function poll() {
    let pads;
    try {
      pads = view.navigator.getGamepads?.() ?? [];
    } catch (error) {
      if (error.name !== 'SecurityError') throw error;
      pads = []; // Embedded pages may lack gamepad permission.
    }
    const pad = Array.from(pads).find(p => p?.connected && (index === null || p.index === index));
    if (!pad) {
      if (index !== null) disconnect(index);
      return;
    }
    index = pad.index;
    controller.clear();
    for (const [name, binding] of actions) {
      const [axis, direction, threshold = 0.35] = binding.axis ?? [];
      if (binding.buttons?.some(i => pad.buttons[i]?.pressed) ||
          (axis !== undefined && pad.axes[axis] * direction > threshold)) {
        controller.add(name);
      }
    }
    if (waitForNeutral) {
      waitForNeutral = controller.size > 0;
      controller.clear();
    }
    sync();
  }

  return {
    sample() {
      if (!disposed) poll();
      const state = {held: new Set(held), pressed, released};
      pressed = new Set();
      released = new Set();
      return state;
    },
    dispose() {
      disposed = true;
      listeners.abort();
      reset();
    }
  };
}
