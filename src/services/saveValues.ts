export function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

export const whole = (value: unknown): value is number =>
  typeof value === 'number' && Number.isSafeInteger(value);
export const nonnegative = (value: unknown): value is number => whole(value) && value >= 0;
export const positive = (value: unknown): value is number => whole(value) && value > 0;
