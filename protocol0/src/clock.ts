// Clocks. Tests use a clock they control, so no test waits for real days.
import type { Clock } from './types.js';

export const DAY = 24 * 60 * 60 * 1000;

export function systemClock(): Clock {
  return { now: () => Date.now() };
}

export class TestClock implements Clock {
  private t: number;
  constructor(start = Date.UTC(2026, 10, 1, 9, 0, 0)) {
    this.t = start;
  }
  now(): number {
    return this.t++;
  }
  peek(): number {
    return this.t;
  }
  advance(ms: number): void {
    this.t += ms;
  }
  advanceDays(days: number): void {
    this.t += days * DAY;
  }
  set(t: number): void {
    this.t = t;
  }
}
