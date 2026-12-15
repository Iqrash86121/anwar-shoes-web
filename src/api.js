import { API_URL } from "./config";

export async function fetchProducts() {
  const res = await fetch(`${API_URL}/api/products/public`);
  if (!res.ok) throw new Error("Could not load products");
  const data = await res.json();
  if (!Array.isArray(data)) throw new Error("Unexpected response from server");
  return data;
}

// Cloudinary images ko auto-format/quality/width de kar halka kar deta hai
export function optimizeImg(url, w = 500) {
  if (!url) return "";
  return url.includes("/upload/") ? url.replace("/upload/", `/upload/f_auto,q_auto,w_${w}/`) : url;
}

export const money = (n) => `Rs. ${Number(n || 0).toLocaleString("en-PK")}`;

// All photos of a product: color photos first, then any other photos.
export const photos = (p) => {
  const byColor = (p?.colorImages || []).map((c) => c.image);
  return [...byColor, ...(p?.images || []).filter((u) => !byColor.includes(u))];
};

// The photo that belongs to one color ("" when that color has no photo).
export const colorPhoto = (p, color) =>
  (p?.colorImages || []).find((c) => String(c.color).toLowerCase() === String(color).toLowerCase())?.image || "";

// Pairs in stock for one size (null when the product does not track stock per size).
export const sizeQty = (p, size) => {
  const row = (p?.sizeStock || []).find((r) => r.size === size);
  return row ? row.quantity : null;
};

import { useQuery } from "@tanstack/react-query";

export const useProducts = () =>
  useQuery({
    queryKey: ["products"],
    queryFn: fetchProducts,
    staleTime: 30 * 1000,
    refetchOnMount: "always",
  });