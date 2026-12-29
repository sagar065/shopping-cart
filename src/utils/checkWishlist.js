export const checkIsProductInWishlist = (wishlist, productId) => {
  if (!Array.isArray(wishlist) || !productId) return false;

  return wishlist.some((item) => {
    if (!item) return false;
    if (typeof item === "string") return String(item) === String(productId);

    const itemId = item?.product?._id || item?.productId?._id || item?._id || item?.id;
    return String(itemId) === String(productId);
  });
};