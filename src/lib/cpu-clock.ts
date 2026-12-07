/**
 * Milliseconds of CPU time this process has used so far (user + system, every thread), for the time budgets in tests.
 *
 * Use it like `performance.now()`: read it before and after the work and subtract. Unlike wall-clock time it does not
 * grow while the operating system runs other processes, so a budget holds when `node --test` runs files side by side or
 * a build runs next to the tests. It still counts all the work the generator does, garbage collection threads included,
 * so it does not undercount what a card costs.
 */
export function cpuClock(): number {
  const { user, system } = process.cpuUsage();
  return (user + system) / 1000;
}
