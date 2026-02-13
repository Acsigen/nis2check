import { describe, it, expect, vi } from 'vitest';
import { debounce } from '../../src/lib/utils/debounce.js';

describe('debounce', () => {
  it('delays function execution', async () => {
    const fn = vi.fn();
    const debounced = debounce(fn, 100);

    debounced('a');
    debounced('b');
    debounced('c');

    expect(fn).not.toHaveBeenCalled();

    await new Promise(resolve => setTimeout(resolve, 150));

    expect(fn).toHaveBeenCalledTimes(1);
    expect(fn).toHaveBeenCalledWith('c');
  });

  it('uses default 300ms delay', async () => {
    const fn = vi.fn();
    const debounced = debounce(fn);

    debounced();
    expect(fn).not.toHaveBeenCalled();

    await new Promise(resolve => setTimeout(resolve, 350));

    expect(fn).toHaveBeenCalledTimes(1);
  });
});
