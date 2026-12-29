import React, { useEffect, useState } from 'react'
import { useDispatch } from 'react-redux'
import { useParams, useNavigate } from 'react-router-dom'
import { getProductReviews } from "../services/operations/productAPI"
import { FaArrowLeft } from 'react-icons/fa'
import RatingSummary from '../components/RatingAndReviews/RatingSummary'
import RatingReviewCard from "../components/RatingAndReviews/RatingReviewCard"

const ProductReviews = () => {
    const { productId } = useParams()
    const dispatch = useDispatch()
    const navigate = useNavigate()

    const [reviewList, setReviewList] = useState([])
    const [averageRating, setAverageRating] = useState(0)
    const [totalReviews, setTotalReviews] = useState(0)

    useEffect(() => {
        const fetchReviews = async () => {
            if (productId) {
                const res = await dispatch(getProductReviews(productId))
                
                if (res?.success || res?.data) {
                    setReviewList(res?.data?.reviews || [])
                    setAverageRating(res?.data?.averageRating || 0)
                    setTotalReviews(res?.data?.totalReviews || 0)
                }
            }
        }
        fetchReviews()
    }, [productId, dispatch])

  
    const productName = reviewList.length > 0 ? reviewList[0]?.product?.name : "Product"

   

    return (
        <div className="max-w-4xl mx-auto p-4 sm:p-6 bg-white min-h-screen pb-24 sm:pb-24 md:pb-10">
            
            <div className="flex items-center gap-3 border-b pb-4 mb-6">
                <button 
                    onClick={() => navigate(-1)} 
                    className="p-2 hover:bg-slate-100 rounded-full transition-colors cursor-pointer text-slate-700"
                    title="Back to Product"
                >
                    <FaArrowLeft size={18} />
                </button>
                <div>
                    <h1 className="text-lg sm:text-xl font-bold text-slate-900 line-clamp-1">
                        Ratings & Reviews
                    </h1>
                    <p className="text-xs text-slate-500 font-medium">
                        for {productName}
                    </p>
                </div>
            </div>
            
            {/* Rating Summary Section */}
            <div>
                <RatingSummary
                    averageRating={averageRating}
                    totalReviews={totalReviews}
                    reviewList={reviewList}
                />
            </div>
             
            {/* All Reviews List Section */}
            <div>
                <RatingReviewCard
                    reviews={reviewList}
                />
            </div>
            
        </div>
    )
}

export default ProductReviews