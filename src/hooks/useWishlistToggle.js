import { useSelector, useDispatch } from "react-redux";
import { toast } from "react-hot-toast";
import { ACCOUNT_TYPE } from "../utils/constants";
import { addToWishlist, removeFromWishlist } from "../services/operations/wishlistAPI";


export const useWishlistToggle = () => {
  const dispatch = useDispatch();
  const { token, user } = useSelector((state) => state.auth);

  const handleToggleWishlist = (e, product, isProductInWishlist) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }

    if (!product) return;

    if (!token) {
      toast.error("Please login first to add items to wishlist!");
      return;
    }

    if (user?.accountType !== ACCOUNT_TYPE.CUSTOMER) {
      toast.error("Only customers can add items to wishlist!");
      return;
    }

    const productId = product?._id || product?.id
    
    if (isProductInWishlist) {
      dispatch(removeFromWishlist(productId, token));
    } else {
      dispatch(addToWishlist(product, token));
    }
  };

  return { handleToggleWishlist };
};