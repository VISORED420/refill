export const products = [
  { sku: "bottle-500-bone", name: "The Daily Bottle", color: "Bone", spec: "500 mL", category: "Bottles", image: "/media/bottle-bone.webp", swatch: "#d8d2c1", demoQuantity: 24 },
  { sku: "bottle-750-sage", name: "The Daily Bottle", color: "Sage", spec: "750 mL", category: "Bottles", image: "/media/bottle-sage.webp", swatch: "#7c8872", demoQuantity: 4 },
  { sku: "lunchbox-graphite", name: "The Everyday Lunchbox", color: "Graphite", spec: "1.1 L", category: "Lunchboxes", image: "/media/lunchbox-graphite.webp", swatch: "#414540", demoQuantity: 18 },
  { sku: "lunchbox-clay", name: "The Everyday Lunchbox", color: "Clay", spec: "1.1 L", category: "Lunchboxes", image: "/media/lunchbox-clay.webp", swatch: "#a96754", demoQuantity: 3 },
] as const;

export const features = [
  { number: "26", title: "Leak-proof seal", description: "A screw cap and gasket keep the water where it belongs.", position: "seal" },
  { number: "29", title: "500 mL / 750 mL", description: "Two sizes for a lighter carry or more time between refills.", position: "volume" },
  { number: "28", title: "BPA-free materials", description: "Materials selected for a bottle you can reach for every day.", position: "material" },
  { number: "31", title: "Durability rating", description: "A protective base and sturdy shell are designed for everyday knocks.", position: "base" },
] as const;

export type StockResponse = { source: "demo" | "live"; quantities: Record<string, number> };
