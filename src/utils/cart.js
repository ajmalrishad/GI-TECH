/**
 * Shared inquiry cart helpers backed by localStorage ("cart") and "cartUpdated" events.
 */

export const getBrandProductId = (brand, product) => {
  const brandSlug = String(brand?.id || "brand")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const seriesSlug = String(product?.series || "product")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return `${brandSlug}:${seriesSlug}`;
};

export const getCartItems = () => {
  try {
    const parsed = JSON.parse(localStorage.getItem("cart"));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export const addProductToCart = (brand, product) => {
  const existingCart = getCartItems();
  const itemId = getBrandProductId(brand, product);
  const existingIndex = existingCart.findIndex((item) => item.id === itemId);

  let nextQty = 1;
  if (existingIndex > -1) {
    nextQty = (existingCart[existingIndex].quantity || 1) + 1;
    existingCart[existingIndex] = {
      ...existingCart[existingIndex],
      quantity: nextQty,
    };
  } else {
    existingCart.push({
      id: itemId,
      title: product.series,
      brand: brand.name,
      image: brand.image,
      description: product.headline || product.details || brand.description,
      quantity: 1,
    });
  }

  localStorage.setItem("cart", JSON.stringify(existingCart));
  window.dispatchEvent(new Event("cartUpdated"));

  return { id: itemId, title: product.series, brand: brand.name, quantity: nextQty };
};
