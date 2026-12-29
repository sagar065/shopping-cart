import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiChevronRight, FiStar, FiCheckCircle, FiEdit3, FiTrash2 } from 'react-icons/fi';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from "react-toastify";
import ConfirmModal from "../common/ConfirmModal";
import {
  createRatingReview,
  updateRatingReview,
  removeRatingReview
} from '../../services/operations/ratingAPI';

const OrderItemCard = ({ order }) => {
  const navigate = useNavigate()
  const dispatch = useDispatch()

  const { token } = useSelector((state) => state.auth || {})
  const { loading } = useSelector((state) => state.rating || {})

  const item = order?.items?.[0] || {}
  const totalItemsCount = order?.items?.length || 1

  const initialHasSubmitted = Boolean(item?.rating && item?.comment)

  const [rating, setRating] = useState(item?.rating || 0)
  const [comment, setComment] = useState(item?.comment || '')

  const [isSubmitted, setIsSubmitted] = useState(initialHasSubmitted)
  const [isEditing, setIsEditing] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)

  const [ratingText, setRatingText] = useState(
    rating === 1 ? "Bad" : rating === 2 ? "Not Good" : rating === 3 ? "Average" : rating === 4 ? "Good" : rating === 5 ? "Excellent" : "Tap to rate"
  )

  const formatDate = (dateString) => {
    if (!dateString) return "Soon"
    const options = { day: 'numeric', month: 'short', year: 'numeric' }
    return new Date(dateString).toLocaleDateString('en-IN', options)
  }

  const isCancelled = order?.orderStatus === "Cancelled"
  const isDelivered = order?.orderStatus === "Delivered"

  const handleOpenDetails = () => {
    navigate(`/order-details/${order._id}`, {
      state: {
        order,
        reviewState: {
          rating,
          comment,
          ratingText,
          isSubmitted: Boolean(isSubmitted && rating > 0 && comment.trim().length > 0),
        },
      }
    })
  }

  const handleStarClick = (selectedStar, e) => {
    e.stopPropagation()
    if (isSubmitted && !isEditing) return

    setRating(selectedStar)
    const texts = { 1: "Bad", 2: "Not Good", 3: "Average", 4: "Good", 5: "Excellent" }
    setRatingText(texts[selectedStar])
  }

  const handleSubmitReview = async (e) => {
    e.stopPropagation()

    if (rating === 0 || !comment.trim()) return

    const ratingData = {
      rating: rating,
      comment: comment
    }

    const productId = item?.product?._id
    if (!productId) {
      toast.error("Product ID not found!")
      return
    }

    try {
      let res

      if (isEditing) {
        res = await dispatch(updateRatingReview(productId, ratingData, token))
      } else {
        res = await dispatch(createRatingReview(productId, ratingData, token))
      }

      if (res) {
        setIsSubmitted(true)
        setIsEditing(false)
        toast.success(isEditing ? "Review updated successfully!" : "Review submitted successfully!")
      } else {
        toast.error(res?.message || "Something went wrong!")
      }
    } catch (error) {
      console.error("Error submitting review:", error)
      toast.error("Failed to save review.")
    }
  }

  const handleDeleteReview = (e) => {
    e.stopPropagation()
    setShowDeleteModal(true)
  }

  const handleConfirmDelete = async () => {
    const productId = item?.product?._id
    if (!productId) {
      toast.error("Product ID not found!")
      setShowDeleteModal(false)
      return
    }

    try {
      const res = await dispatch(removeRatingReview(productId, token))

      if (res) {
        setIsSubmitted(false)
        setIsEditing(false)
        setRating(0)
        setComment('')
        setRatingText("Tap to rate")
        toast.success("Review deleted successfully!")
      } else {
        toast.error("Failed to delete review.")
      }
    } catch (error) {
      console.error("Error deleting review:", error)
      toast.error("Something went wrong while deleting.")
    } finally {
      setShowDeleteModal(false)
    }
  }

  const isFormValid = rating > 0 && comment.trim().length > 0

  return (
    <div
      className={`rounded-2xl p-4 border shadow-sm transition-all hover:shadow-md mb-3 ${
        isCancelled
          ? "bg-red-50/30 border-red-200/80"
          : "bg-white border-gray-200/80"
      }`}
    >
      <div
        onClick={handleOpenDetails}
        className="flex items-center space-x-3 cursor-pointer"
      >
        <img
          src={item?.product?.images?.[0] || item?.product?.name}
          alt={item?.product?.name || "Product"}
          className={`w-16 h-16 rounded-xl object-cover bg-gray-100 border border-gray-100 flex-shrink-0 ${
            isCancelled ? "opacity-75 grayscale-[25%]" : ""
          }`}
        />

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-semibold text-gray-800 truncate">
              {item?.product?.name || "Product Name"}
              {totalItemsCount > 1 && (
                <span className="text-gray-500 font-normal">
                  {" "}
                  & {totalItemsCount - 1} more
                </span>
              )}
            </h3>
            {isCancelled && (
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-red-100 text-red-700 flex-shrink-0">
                Cancelled
              </span>
            )}
          </div>

          {!isCancelled && (
            <p className="text-xs text-gray-500 mt-1">
              {isDelivered ? "Delivered on: " : "Delivery by: "}
              <span className="font-bold text-emerald-600">
                {formatDate(order?.expectedDeliveryDate)}
              </span>
            </p>
          )}
        </div>

        <FiChevronRight className="w-5 h-5 text-gray-400 flex-shrink-0" />
      </div>

      {isDelivered && !isCancelled && (
        <div
          className="mt-3 pt-3 border-t border-gray-100 space-y-2.5"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-emerald-700">
              {ratingText}
            </span>
            {isSubmitted && !isEditing && (
              <FiCheckCircle className="w-4 h-4 text-emerald-600" />
            )}
          </div>

          <div
            className={`flex items-center space-x-1 ${
              isSubmitted && !isEditing ? 'opacity-90' : ''
            }`}
          >
            {[1, 2, 3, 4, 5].map((star) => {
              const isFilled = rating >= star
              return (
                <FiStar
                  key={star}
                  onClick={(e) => handleStarClick(star, e)}
                  className={`w-5 h-5 transition-transform ${
                    isSubmitted && !isEditing
                      ? 'cursor-default'
                      : 'cursor-pointer active:scale-110'
                  } ${isFilled ? 'text-emerald-600 fill-current' : 'text-gray-300'}`}
                />
              )
            })}
          </div>

          {(!isSubmitted || isEditing) ? (
            <div className="space-y-2 pt-1">
              <input
                type="text"
                placeholder="Write your review here..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                className="w-full text-xs bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 focus:outline-none focus:border-emerald-600 text-gray-800 transition-colors"
              />

              <div className="flex justify-end space-x-2">
                {isEditing && (
                  <button
                    onClick={() => setIsEditing(false)}
                    className="text-xs font-semibold text-gray-600 bg-gray-100 px-3 py-1.5 rounded-xl hover:bg-gray-200 transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                )}

                <button
                  onClick={handleSubmitReview}
                  disabled={!isFormValid || loading}
                  className={`text-xs font-semibold text-white px-4 py-1.5 rounded-xl transition-colors shadow-sm ${
                    !isFormValid || loading
                      ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      : 'bg-emerald-600 hover:bg-emerald-700 cursor-pointer'
                  }`}
                >
                  {loading
                    ? "Submitting..."
                    : isEditing
                    ? "Update Review"
                    : "Submit Review"}
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between bg-emerald-50/60 border border-emerald-100 rounded-xl p-2.5 gap-2">
              <p className="text-xs text-emerald-900 italic truncate flex-1 font-medium">
                "{comment}"
              </p>

              <div className="flex items-center space-x-2 flex-shrink-0">
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    setIsEditing(true)
                  }}
                  className="flex items-center space-x-1 text-xs font-semibold text-emerald-700 bg-white border border-emerald-300 px-3 py-1.5 rounded-lg hover:bg-emerald-50 transition-colors shadow-xs cursor-pointer"
                >
                  <FiEdit3 className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>

                <button
                  onClick={handleDeleteReview}
                  className="flex items-center space-x-1 text-xs font-semibold px-3 py-1.5 rounded-lg text-red-600 bg-white border border-red-300 hover:bg-red-50 transition-colors shadow-xs cursor-pointer"
                >
                  <FiTrash2 className="w-3.5 h-3.5" />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      <ConfirmModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleConfirmDelete}
        title="Delete Review?"
        message="Are you sure you want to delete your review? This action cannot be undone."
        confirmText="Delete"
        loading={loading}
      />
    </div>
  )
}

export default OrderItemCard;