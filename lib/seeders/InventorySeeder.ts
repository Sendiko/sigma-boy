import { BaseSeeder } from "./BaseSeeder";

export type InventorySeed = {
  id: string;
  name: string;
  category: string;
  stockLevel: number;
  sku: string;
  status: string;
};

export class InventorySeeder extends BaseSeeder<InventorySeed> {
  seed(): InventorySeed[] {
    return [
      {
        id: "i-1",
        name: "Pro Racket V2",
        category: "Rackets",
        stockLevel: 24,
        sku: "RC-001",
        status: "In Stock",
      },
      {
        id: "i-2",
        name: "Shuttlecocks (Tubes)",
        category: "Consumables",
        stockLevel: 3,
        sku: "SC-T77",
        status: "Low Stock",
      },
      {
        id: "i-3",
        name: "Overgrips (Pack of 3)",
        category: "Grips",
        stockLevel: 56,
        sku: "GR-003",
        status: "In Stock",
      },
    ];
  }
}
