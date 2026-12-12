import { products, type StockResponse } from "../../catalog";

export const dynamic = "force-dynamic";

export async function GET() {
  const headers = { "Cache-Control": "no-store" };
  const feed = process.env.REFILL_INVENTORY_URL;
  if (!feed) {
    const demo: StockResponse = {
      source: "demo",
      quantities: Object.fromEntries(products.map(({ sku, demoQuantity }) => [sku, demoQuantity])),
    };
    return Response.json(demo, { headers });
  }

  try {
    const token = process.env.REFILL_INVENTORY_TOKEN;
    const upstream = await fetch(feed, {
      cache: "no-store",
      headers: token ? { Authorization: "Bearer " + token } : undefined,
      signal: AbortSignal.timeout(5000),
    });
    if (!upstream.ok) throw new Error("Inventory service failed");
    const inventory = await upstream.json() as { quantities?: Record<string, unknown> } | null;
    const quantities: Record<string, number> = {};
    for (const { sku } of products) {
      const quantity = inventory?.quantities?.[sku];
      if (typeof quantity === "number" && Number.isSafeInteger(quantity) && quantity >= 0) {
        quantities[sku] = quantity;
      }
    }
    return Response.json({ source: "live", quantities } satisfies StockResponse, { headers });
  } catch {
    return Response.json({ error: "Inventory is temporarily unavailable." }, { headers, status: 502 });
  }
}
