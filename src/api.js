import { useQuery } from "@tanstack/react-query";
import { API_URL, STORE } from "./config";

// Last product list is kept in the browser, so repeat visits show shoes at once
// while the server wakes up. Fresh stock is always fetched right after.
const CACHE = "anwar_products_v1";
const readCache = () => {
  try {
    const list = JSON.parse(localStorage.getItem(CACHE));
    return Array.isArray(list) && list.length ? list : undefined;
  } catch { return undefined; }
};

export async function fetchProducts() {
  const res = await fetch(`${API_URL}/api/products/public`);
  if (!res.ok) throw new Error("Could not load products");
  const data = await res.json();
  if (!Array.isArray(data)) throw new Error("Unexpected response from server");
  try { localStorage.setItem(CACHE, JSON.stringify(data)); } catch { /* storage full or off */ }
  return data;
}

export const useProducts = () =>
  useQuery({
    queryKey: ["products"],
    queryFn: fetchProducts,
    initialData: readCache,
    initialDataUpdatedAt: 0,
    staleTime: 30 * 1000,
    refetchOnMount: "always",
  });

// Cloudinary images ko auto-format/quality/width de kar halka kar deta hai
export function optimizeImg(url, w = 500) {
  if (!url) return "";
  return url.includes("/upload/") ? url.replace("/upload/", `/upload/f_auto,q_auto,c_limit,w_${w}/`) : url;
}

export const money = (n) => `${STORE.currency} ${Number(n || 0).toLocaleString("en-PK")}`;

// All photos of a product: color photos first, then any other photos.
export const photos = (p) => {
  const byColor = (p?.colorImages || []).map((c) => c.image).filter(Boolean);
  return [...new Set([...byColor, ...(p?.images || [])])];
};

// The photo that belongs to one color ("" when that color has no photo).
export const colorPhoto = (p, color) =>
  (p?.colorImages || []).find((c) => String(c.color).toLowerCase() === String(color).toLowerCase())?.image || "";

// Pairs in stock for one size (null when the product does not track stock per size).
export const sizeQty = (p, size) => {
  const row = (p?.sizeStock || []).find((r) => r.size === size);
  return row ? row.quantity : null;
};

const bySize = (a, b) => String(a).localeCompare(String(b), "en", { numeric: true });

// Sizes that can be bought right now, smallest first.
export const sizesInStock = (p) => {
  // Stock saved per color only: fall back to the sizes listed on the product.
  const list = p?.variants?.some((v) => v.size)
    ? p.variants.filter((v) => v.quantity > 0).map((v) => v.size)
    : p?.sizeStock?.length
      ? p.sizeStock.filter((r) => r.quantity > 0).map((r) => r.size)
      : p?.sizes || [];
  return [...new Set(list.filter(Boolean).map(String))].sort(bySize);
};

export const allSizes = (list) => [...new Set(list.flatMap(sizesInStock))].sort(bySize);

export const waLink = (text) => `https://wa.me/${STORE.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
