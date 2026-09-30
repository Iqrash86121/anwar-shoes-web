import { API_URL } from "./config";

export async function fetchProducts() {
  const res = await fetch(`${API_URL}/api/products/public`);
  if (!res.ok) throw new Error("Could not load products");
  return res.json();
}

// Cloudinary images ko auto-format/quality/width de kar halka kar deta hai
export function optimizeImg(url, w = 500) {
  if (!url) return "";
  return url.includes("/upload/") ? url.replace("/upload/", `/upload/f_auto,q_auto,w_${w}/`) : url;
}

export const money = (n) => `Rs. ${Number(n || 0).toLocaleString("en-PK")}`;

import { useQuery } from "@tanstack/react-query";
export const useProducts = () => useQuery({ queryKey: ["products"], queryFn: fetchProducts });
