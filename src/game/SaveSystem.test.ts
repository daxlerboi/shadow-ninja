import { afterEach, describe, it } from 'node:test';
import { strict as assert } from 'node:assert';
import { SaveSystem } from './SaveSystem';

const storage = new Map<string, string>();

Object.defineProperty(globalThis, 'localStorage', {
  configurable: true,
  value: {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => storage.set(key, value),
    removeItem: (key: string) => storage.delete(key),
    clear: () => storage.clear(),
  },
});

afterEach(() => storage.clear());

describe('SaveSystem', () => {
  it('returns independent nested objects for fresh progress defaults', () => {
    const first = SaveSystem.loadProgress();
    first.unlockedLevels[1] = 5;
    first.upgrades.dashLevel = 5;
    const second = SaveSystem.loadProgress();
    assert.equal(second.unlockedLevels[1], 1);
    assert.equal(second.upgrades.dashLevel, 1);
  });

  it('awards only improvements over the previous best level record', () => {
    const first = SaveSystem.recordLevelComplete(1, 1, 100, 15, 1, 1, 1);
    assert.equal(first.coinsAddedToWallet, 15);
    const replay = SaveSystem.recordLevelComplete(1, 1, 90, 15, 1, 1, 1);
    assert.equal(replay.coinsAddedToWallet, 0);
    assert.equal(replay.progress.totalCoins, 15);
    assert.equal(replay.progress.guardiansRescued, 1);
    const improved = SaveSystem.recordLevelComplete(1, 1, 120, 20, 2, 1, 2);
    assert.equal(improved.coinsAddedToWallet, 5);
    assert.equal(improved.progress.totalCoins, 20);
    assert.equal(improved.progress.guardiansRescued, 2);
    assert.equal(improved.progress.crystalsCollected, 1);
    assert.equal(improved.progress.unlockedLevels[1], 2);
  });

  it('deducts upgrade costs from the wallet exactly once', () => {
    SaveSystem.recordLevelComplete(1, 1, 100, 50, 0, 0, 0);
    const purchase = SaveSystem.purchaseUpgrade('dashLevel');
    assert.equal(purchase.success, true);
    assert.equal(purchase.progress.upgrades.dashLevel, 2);
    assert.equal(purchase.progress.totalCoins, 20);
  });

  it('does not allow an upgrade purchase without enough coins', () => {
    const purchase = SaveSystem.purchaseUpgrade('dashLevel');
    assert.equal(purchase.success, false);
    assert.equal(purchase.progress.upgrades.dashLevel, 1);
    assert.equal(purchase.progress.totalCoins, 0);
  });
});
