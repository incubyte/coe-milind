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
      default:
        return this.updateNormalItem(item);
    }
  }

  private updateAgedBrie(item: Item) {
    if (item.name != ItemName.AgedBrie && item.name != ItemName.BackstagePasses) {
      if (item.quality > 0) {
        item.quality = item.quality - 1
      }
    } else {
      if (item.quality < 50) {
        item.quality = item.quality + 1
        if (item.name == ItemName.BackstagePasses) {
          if (item.sellIn < 11) {
            if (item.quality < 50) {
              item.quality = item.quality + 1
            }
          }
          if (item.sellIn < 6) {
            if (item.quality < 50) {
              item.quality = item.quality + 1
            }
          }
        }
      }
    }
    item.sellIn = item.sellIn - 1;
    if (item.sellIn < 0) {
      if (item.name != ItemName.AgedBrie) {
        if (item.name != ItemName.BackstagePasses) {
          if (item.quality > 0) {
            item.quality = item.quality - 1
          }
        } else {
          item.quality = item.quality - item.quality
        }
      } else {
        if (item.quality < 50) {
          item.quality = item.quality + 1
        }
      }
    }
  }

  private updateBackstagePass(item: Item) {
    if (item.name != ItemName.AgedBrie && item.name != ItemName.BackstagePasses) {
      if (item.quality > 0) {
        item.quality = item.quality - 1
      }
    } else {
      if (item.quality < 50) {
        item.quality = item.quality + 1
        if (item.name == ItemName.BackstagePasses) {
          if (item.sellIn < 11) {
            if (item.quality < 50) {
              item.quality = item.quality + 1
            }
          }
          if (item.sellIn < 6) {
            if (item.quality < 50) {
              item.quality = item.quality + 1
            }
          }
        }
      }
    }
    item.sellIn = item.sellIn - 1;
    if (item.sellIn < 0) {
      if (item.name != ItemName.AgedBrie) {
        if (item.name != ItemName.BackstagePasses) {
          if (item.quality > 0) {
            item.quality = item.quality - 1
          }
        } else {
          item.quality = item.quality - item.quality
        }
      } else {
        if (item.quality < 50) {
          item.quality = item.quality + 1
        }
      }
    }
  }

  private updateNormalItem(item: Item) {
    if (item.name != ItemName.AgedBrie && item.name != ItemName.BackstagePasses) {
      if (item.quality > 0) {
        item.quality = item.quality - 1
      }
    } else {
      if (item.quality < 50) {
        item.quality = item.quality + 1
        if (item.name == ItemName.BackstagePasses) {
          if (item.sellIn < 11) {
            if (item.quality < 50) {
              item.quality = item.quality + 1
            }
          }
          if (item.sellIn < 6) {
            if (item.quality < 50) {
              item.quality = item.quality + 1
            }
          }
        }
      }
    }
    item.sellIn = item.sellIn - 1;
    if (item.sellIn < 0) {
      if (item.name != ItemName.AgedBrie) {
        if (item.name != ItemName.BackstagePasses) {
          if (item.quality > 0) {
            item.quality = item.quality - 1
          }
        } else {
          item.quality = item.quality - item.quality
        }
      } else {
        if (item.quality < 50) {
          item.quality = item.quality + 1
        }
      }
    }
  }
}
