import { getStore } from "@netlify/blobs";
import "../../public/catalog.js";
import "../../public/orders-core.js";

export default async (req) => {
  if (Number(req.headers.get("content-length") || 0) > 5000) return Response.json({ error: "Request bahut badi hai" }, { status: 413 });
  let body;
  try { body = await req.json(); } catch { return Response.json({ error: "Galat request" }, { status: 400 }); }

  const blobs = getStore({ name: "ss-orders", consistency: "strong" });
  const store = {
    get: (k) => blobs.get(k, { type: "json" }),
    set: (k, v) => blobs.setJSON(k, v),
    list: async (prefix) => (await blobs.list({ prefix })).blobs.map((b) => b.key),
  };
  const cat = globalThis.SS_CATALOG;
  const handle = globalThis.SS_ORDERS.create(store, cat, {
    staffPin: Netlify.env.get("STAFF_PIN"),
    days: cat.deliveryDays,
    upi: cat.upi,
  });
  const out = await handle(body);
  return Response.json(out, { status: out.error ? out.status || 400 : 200, headers: { "cache-control": "no-store" } });
};

export const config = {
  path: "/api/orders",
  method: "POST",
  rateLimit: { windowSize: 60, windowLimit: 60, aggregateBy: ["ip", "domain"] },
};
