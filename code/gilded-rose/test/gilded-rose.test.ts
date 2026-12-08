import { describe, expect, it } from 'vitest';
import { GildedRose, Item } from '../app/gilded-rose';

describe('Gilded Rose', () => {
  it('should lower sellIn and quality by 1 for a normal item after one day', () => {
    const gildedRose = new GildedRose([new Item('+5 Dexterity Vest', 10, 20)]);

    const [item] = gildedRose.updateQuality();

    expect(item.sellIn).toBe(9);
    expect(item.quality).toBe(19);
  });
});
