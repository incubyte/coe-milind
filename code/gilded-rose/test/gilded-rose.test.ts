import { describe, expect, it } from 'vitest'
import { GildedRose, Item } from '../app/gilded-rose'

describe('Gilded Rose', () => {
  it('should lower sellIn and quality by 1 for a normal item after one day', () => {
    const gildedRose = new GildedRose([new Item('+5 Dexterity Vest', 10, 20)])

    const [item] = gildedRose.updateQuality()

    expect(item.sellIn).toBe(9)
    expect(item.quality).toBe(19)
  })

  it('should still lower normal item quality by 1 on its last day before the sell date', () => {
    const gildedRose = new GildedRose([new Item('+5 Dexterity Vest', 1, 20)])

    const [item] = gildedRose.updateQuality()

    expect(item.sellIn).toBe(0)
    expect(item.quality).toBe(19)
  })

  it('should lower quality by 2 for a normal item once its sell date has passed', () => {
    const gildedRose = new GildedRose([new Item('Elixir of the Mongoose', 0, 10)])

    const [item] = gildedRose.updateQuality()

    expect(item.sellIn).toBe(-1)
    expect(item.quality).toBe(8)
  })

  it('should never lower quality below 0 for a normal item', () => {
    const gildedRose = new GildedRose([new Item('+5 Dexterity Vest', 5, 0)])

    const [item] = gildedRose.updateQuality()

    expect(item.quality).toBe(0)
  });

  it('should never lower quality below 0 for a normal item once its sell date has passed', () => {
    const gildedRose = new GildedRose([new Item('Elixir of the Mongoose', 0, 1)])

    const [item] = gildedRose.updateQuality()

    expect(item.quality).toBe(0)
  })

  it('should raise quality by 1 for Aged Brie after one day', () => {
    const gildedRose = new GildedRose([new Item('Aged Brie', 2, 0)])

    const [item] = gildedRose.updateQuality()

    expect(item.sellIn).toBe(1)
    expect(item.quality).toBe(1)
  })

  it('should still raise Aged Brie quality by 1 on its last day before the sell date', () => {
    const gildedRose = new GildedRose([new Item('Aged Brie', 1, 0)])

    const [item] = gildedRose.updateQuality()

    expect(item.sellIn).toBe(0)
    expect(item.quality).toBe(1)
  })

  it('should raise quality by 2 for Aged Brie once its sell date has passed', () => {
    const gildedRose = new GildedRose([new Item('Aged Brie', 0, 10)])

    const [item] = gildedRose.updateQuality()

    expect(item.sellIn).toBe(-1)
    expect(item.quality).toBe(12)
  })

  it('should never raise quality above 50 for Aged Brie', () => {
    const gildedRose = new GildedRose([new Item('Aged Brie', 5, 50)])

    const [item] = gildedRose.updateQuality()

    expect(item.quality).toBe(50)
  })

  it('should never raise quality above 50 for Aged Brie once its sell date has passed', () => {
    const gildedRose = new GildedRose([new Item('Aged Brie', 0, 49)])

    const [item] = gildedRose.updateQuality()

    expect(item.quality).toBe(50)
  })

  it('should never change sellIn or quality for Sulfuras', () => {
    const gildedRose = new GildedRose([new Item('Sulfuras, Hand of Ragnaros', 0, 80)])

    const [item] = gildedRose.updateQuality()

    expect(item.sellIn).toBe(0)
    expect(item.quality).toBe(80)
  })

  it('should never change sellIn or quality for Sulfuras when its sellIn is already negative', () => {
    const gildedRose = new GildedRose([new Item('Sulfuras, Hand of Ragnaros', -1, 80)])

    const [item] = gildedRose.updateQuality()

    expect(item.sellIn).toBe(-1)
    expect(item.quality).toBe(80)
  })

  it('should raise quality by 1 for backstage passes when more than 10 days remain', () => {
    const gildedRose = new GildedRose([new Item('Backstage passes to a TAFKAL80ETC concert', 11, 20)])

    const [item] = gildedRose.updateQuality()

    expect(item.sellIn).toBe(10)
    expect(item.quality).toBe(21)
  })

  it('should raise quality by 2 for backstage passes when 10 days remain', () => {
    const gildedRose = new GildedRose([new Item('Backstage passes to a TAFKAL80ETC concert', 10, 20)])

    const [item] = gildedRose.updateQuality()

    expect(item.quality).toBe(22)
  })

  it('should raise quality by 2 for backstage passes when 6 days remain', () => {
    const gildedRose = new GildedRose([new Item('Backstage passes to a TAFKAL80ETC concert', 6, 20)])

    const [item] = gildedRose.updateQuality()

    expect(item.quality).toBe(22)
  })

  it('should raise quality by 3 for backstage passes when 5 days remain', () => {
    const gildedRose = new GildedRose([new Item('Backstage passes to a TAFKAL80ETC concert', 5, 20)])

    const [item] = gildedRose.updateQuality()

    expect(item.quality).toBe(23)
  })

  it('should still raise quality by 3 for backstage passes on the last day before the concert', () => {
    const gildedRose = new GildedRose([new Item('Backstage passes to a TAFKAL80ETC concert', 1, 20)])

    const [item] = gildedRose.updateQuality()

    expect(item.sellIn).toBe(0)
    expect(item.quality).toBe(23)
  })

  it('should drop quality to 0 for backstage passes once the concert has passed', () => {
    const gildedRose = new GildedRose([new Item('Backstage passes to a TAFKAL80ETC concert', 0, 20)])

    const [item] = gildedRose.updateQuality()

    expect(item.sellIn).toBe(-1)
    expect(item.quality).toBe(0)
  })

  it('should never raise quality above 50 for backstage passes when more than 10 days remain', () => {
    const gildedRose = new GildedRose([new Item('Backstage passes to a TAFKAL80ETC concert', 15, 50)])

    const [item] = gildedRose.updateQuality()

    expect(item.quality).toBe(50)
  })

  it('should never raise quality above 50 for backstage passes when 10 days remain', () => {
    const gildedRose = new GildedRose([new Item('Backstage passes to a TAFKAL80ETC concert', 10, 49)])

    const [item] = gildedRose.updateQuality()

    expect(item.quality).toBe(50)
  })

  it('should never raise quality above 50 for backstage passes when 5 days remain', () => {
    const gildedRose = new GildedRose([new Item('Backstage passes to a TAFKAL80ETC concert', 5, 48)])

    const [item] = gildedRose.updateQuality()

    expect(item.quality).toBe(50)
  })

  it('should lower quality by 2 for Conjured items, twice as fast as a normal item', () => {
    const gildedRose = new GildedRose([new Item('Conjured Mana Cake', 3, 6)])

    const [item] = gildedRose.updateQuality()

    expect(item.sellIn).toBe(2)
    expect(item.quality).toBe(4)
  })

  it('should still lower Conjured item quality by 2 on its last day before the sell date', () => {
    const gildedRose = new GildedRose([new Item('Conjured Mana Cake', 1, 10)])

    const [item] = gildedRose.updateQuality()

    expect(item.sellIn).toBe(0)
    expect(item.quality).toBe(8)
  })

  it('should lower quality by 4 for Conjured items once their sell date has passed', () => {
    const gildedRose = new GildedRose([new Item('Conjured Mana Cake', 0, 10)])

    const [item] = gildedRose.updateQuality()

    expect(item.sellIn).toBe(-1)
    expect(item.quality).toBe(6)
  })
})
