// Level countdown. Pure logic, stepped by the game's fixed timestep.
export function createTimer(seconds) {
  return { total: seconds, left: seconds };
}

// Returns true only on the step where time runs out.
export function tickTimer(timer, dtSeconds) {
  if (timer.left <= 0) return false;
  timer.left = Math.max(0, timer.left - dtSeconds);
  return timer.left === 0;
}

export function displayTime(timer) {
  return Math.ceil(timer.left);
}
