import { describe, expect, it } from 'vitest';
import { ICON_CHOICES } from './missions';

describe('icônes des missions', () => {
  it('propose des icônes sans doublon', () => {
    expect(new Set(ICON_CHOICES).size).toBe(ICON_CHOICES.length);
  });
});
