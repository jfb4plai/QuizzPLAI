import { describe, it, expect } from 'vitest';
import { isDistributionVisible } from './distributionVisibility';

const base = { choice: null, revealed: false, responses: 0, participants: 0 };

describe('isDistributionVisible', () => {
  it('reste masquée tant que tous les participants n\'ont pas répondu', () => {
    expect(isDistributionVisible({ ...base, responses: 4, participants: 5 })).toBe(false);
  });

  it('s\'affiche quand tous ont répondu', () => {
    expect(isDistributionVisible({ ...base, responses: 5, participants: 5 })).toBe(true);
  });

  it('reste masquée si aucun participant n\'est compté', () => {
    expect(isDistributionVisible({ ...base, responses: 3, participants: 0 })).toBe(false);
  });

  it('s\'affiche à la révélation de la réponse', () => {
    expect(isDistributionVisible({ ...base, revealed: true, responses: 1, participants: 5 })).toBe(true);
  });

  it('le choix de l\'animateur l\'emporte dans les deux sens', () => {
    expect(isDistributionVisible({ ...base, choice: true, responses: 1, participants: 5 })).toBe(true);
    expect(isDistributionVisible({ ...base, choice: false, revealed: true, responses: 5, participants: 5 })).toBe(false);
  });
});
