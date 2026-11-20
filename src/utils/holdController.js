/** One completion per hold; injectable timers make cancellation deterministic in tests. */
export function createHoldController({ duration, onComplete, schedule = setTimeout, unschedule = clearTimeout }) {
  let timer = null;
  let holding = false;
  let generation = 0;
  return {
    start() {
      if (holding) return false;
      holding = true;
      const current = ++generation;
      timer = schedule(() => {
        if (!holding || current !== generation) return;
        holding = false; timer = null;
        onComplete();
      }, Math.max(0, Number(duration) || 0));
      return true;
    },
    cancel() {
      generation += 1;
      holding = false;
      if (timer !== null) unschedule(timer);
      timer = null;
    },
    get holding() { return holding; },
  };
}
