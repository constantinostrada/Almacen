import type { Clock } from '@/application/ports/Clock';

/**
 * Infrastructure — SystemClock
 *
 * Real-time implementation of the Clock port. The only place we read
 * wall-clock time, so use cases stay testable.
 */
export class SystemClock implements Clock {
  now(): Date {
    return new Date();
  }
}
