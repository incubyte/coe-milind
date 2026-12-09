export class Item {
  name: string;
  sellIn: number;
  quality: number;

  constructor(name, sellIn, quality) {
    this.name = name;
    this.sellIn = sellIn;
    this.quality = quality;
  }
}

const ItemName = {
  AgedBrie: 'Aged Brie',
  BackstagePasses: 'Backstage passes to a TAFKAL80ETC concert',
  Sulfuras: 'Sulfuras, Hand of Ragnaros',
  Conjured: 'Conjured Mana Cake',
} as const;

export class GildedRose {
  items: Array<Item>;

  constructor(items = [] as Array<Item>) {
    this.items = items;
  }

  updateQuality() {
    for (const item of this.items) {
      this.updateItem(item);
    }

    return this.items;
  }

  private updateItem(item: Item) {
    switch (item.name) {
      case ItemName.Sulfuras:
        return;
      case ItemName.AgedBrie:
        return this.updateAgedBrie(item);
      case ItemName.BackstagePasses:
        return this.updateBackstagePass(item);
      case ItemName.Conjured:
        return this.updateConjuredItem(item);
      default:
        return this.updateNormalItem(item);
    }
  }

  private updateAgedBrie(item: Item) {
    this.increaseQuality(item);
    item.sellIn = item.sellIn - 1;
    if (item.sellIn < 0) {
      this.increaseQuality(item);
    }
  }

  private updateBackstagePass(item: Item) {
    this.increaseQuality(item);
    if (item.sellIn < 11) {
      this.increaseQuality(item);
    }
    if (item.sellIn < 6) {
      this.increaseQuality(item);
    }
    item.sellIn = item.sellIn - 1;
    if (item.sellIn < 0) {
      item.quality = 0
    }
  }

  private updateNormalItem(item: Item) {
    this.decreaseQuality(item);
    item.sellIn = item.sellIn - 1;
    if (item.sellIn < 0) {
      this.decreaseQuality(item);
    }
  }

  private updateConjuredItem(item: Item) {
    this.decreaseQuality(item);
    this.decreaseQuality(item);
    item.sellIn = item.sellIn - 1;
    if (item.sellIn < 0) {
      this.decreaseQuality(item);
      this.decreaseQuality(item);
    }
  }

  private increaseQuality(item: Item) {
    if (item.quality < 50) {
      item.quality = item.quality + 1
    }
  }

  private decreaseQuality(item: Item) {
    if (item.quality > 0) {
      item.quality = item.quality - 1
    }
  }
}
