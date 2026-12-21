// Đo khoảng thời gian dài nhất mà JS thread không chạy được timer.
export function startStallMonitor() {
  let last = performance.now();
  let longest = 0;

  const tick = () => {
    const now = performance.now();
    longest = Math.max(longest, now - last);
    last = now;
  };
  const timer = setInterval(tick, 16);

  return function stop() {
    clearInterval(timer);
    tick();
    return longest;
  };
}
