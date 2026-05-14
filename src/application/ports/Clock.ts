/**
 * Port — Clock
 *
 * Abstracts "the current moment" so that use cases can be tested under
 * a deterministic clock. Production wires this to a real-time implementation;
 * tests wire it to a fixed/manually-advanced fake.
 */
export interface Clock {
  now(): Date;
}
