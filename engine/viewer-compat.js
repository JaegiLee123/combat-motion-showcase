// Older Android WebViews evaluate pose tracks at import time, before a viewer can draw.
// Install missing methods only. Pose tracks contain plain objects, arrays and scalars.
if (!Array.prototype.at) {
  Object.defineProperty(Array.prototype, 'at', {
    configurable: true, writable: true,
    value(index) {
      const i = Math.trunc(Number(index)) || 0;
      const j = i < 0 ? this.length + i : i;
      return j >= 0 && j < this.length ? this[j] : undefined;
    },
  });
}
if (!Object.hasOwn) {
  Object.defineProperty(Object, 'hasOwn', {
    configurable: true, writable: true,
    value: (obj, key) => Object.prototype.hasOwnProperty.call(obj, key),
  });
}
if (!Array.prototype.findLast) {
  Object.defineProperty(Array.prototype, 'findLast', {
    configurable: true, writable: true,
    value(test, context) {
      for (let i = this.length - 1; i >= 0; --i) {
        if (test.call(context, this[i], i, this)) return this[i];
      }
    },
  });
}
if (typeof window !== 'undefined' && !window.structuredClone) {
  window.structuredClone = function cloneTrack(value) {
    if (Array.isArray(value)) return value.map(cloneTrack);
    if (!value || typeof value !== 'object') return value;
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, cloneTrack(v)]));
  };
}
