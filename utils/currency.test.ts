import { describe, it, expect } from 'vitest';
import { formatPrice } from './currency';

describe('formatPrice', () => {
  it('formats NZD 9 as $9', () => {
    expect(formatPrice(9)).toBe('$9');
  });

  it('formats whole numbers without decimals', () => {
    expect(formatPrice(15)).toBe('$15');
    expect(formatPrice(199)).toBe('$199');
  });

  it('formats decimal amounts with two decimal places', () => {
    expect(formatPrice(9.99)).toBe('$9.99');
    expect(formatPrice(79.99)).toBe('$79.99');
  });

  it('returns $0 for zero', () => {
    expect(formatPrice(0)).toBe('$0');
  });

  it('handles NaN and invalid input as $0', () => {
    expect(formatPrice(NaN)).toBe('$0');
  });
});
