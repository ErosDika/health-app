const withTimeout = async (input: RequestInfo | URL, init: RequestInit = {}, timeoutMs = 10000) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(input, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
};

const safeNumber = (value: unknown) => {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
};

export type OpenFoodItem = {
  name: string;
  barcode: string | null;
  caloriesPer100g: number;
  proteinPer100g: number;
  carbsPer100g: number;
  fatPer100g: number;
  imageUrl: string | null;
};

const normalizeProduct = (product: any): OpenFoodItem | null => {
  const name = (product?.product_name || product?.generic_name || "").trim();
  if (!name) return null;
  const nutriments = product?.nutriments ?? {};
  const imageUrl =
    product?.image_front_small_url ||
    product?.image_front_url ||
    product?.image_url ||
    null;
  return {
    name,
    barcode: product?.code ? String(product.code) : null,
    caloriesPer100g: safeNumber(nutriments["energy-kcal_100g"]),
    proteinPer100g: safeNumber(nutriments["proteins_100g"]),
    carbsPer100g: safeNumber(nutriments["carbohydrates_100g"]),
    fatPer100g: safeNumber(nutriments["fat_100g"]),
    imageUrl: imageUrl ? String(imageUrl) : null,
  };
};

export const searchOpenFoodFacts = async (query: string) => {
  const url = `https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(
    query
  )}&search_simple=1&action=process&json=1&page_size=20`;
  const response = await withTimeout(url, {}, 10000);
  if (!response.ok) throw new Error("Search request failed");
  const data = await response.json();
  const products = Array.isArray(data?.products) ? data.products : [];
  return products.map(normalizeProduct).filter(Boolean) as OpenFoodItem[];
};

export const lookupBarcodeOpenFoodFacts = async (barcode: string) => {
  const url = `https://world.openfoodfacts.org/api/v0/product/${encodeURIComponent(barcode)}.json`;
  const response = await withTimeout(url, {}, 10000);
  if (!response.ok) throw new Error("Barcode request failed");
  const data = await response.json();
  if (data?.status !== 1) return null;
  return normalizeProduct(data?.product);
};
