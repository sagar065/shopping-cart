import { useNavigate } from "react-router-dom";

export const useProductNavigation = () => {
    const navigate = useNavigate()

    const handleCardClick = (productId) => {
        if (productId) {
            navigate(`/product-details/${productId}`)
        }
    }
    return { handleCardClick }
}