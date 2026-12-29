import { FaStar, FaCheckCircle, FaArrowRight } from 'react-icons/fa'
import { useNavigate, useParams } from 'react-router-dom'


const RatingReviewCard = ({ reviews = [], limit }) => {
    const navigate = useNavigate()
    const { productId } = useParams()

    const displayedReviews = limit ? reviews.slice(0, limit) : reviews;

    if (!Array.isArray(reviews) || reviews.length === 0) {
        return <p className="text-xs text-slate-500 py-4 font-medium">No reviews found for this product yet.</p>
    }

    
    return (
        <div className="mt-8 border-t border-slate-200 pt-6">
            {/* Section Heading */}
            <div className="flex items-center justify-between mb-5">
                <h2 className="text-base sm:text-lg font-bold text-slate-900">Customer Reviews</h2>
                <span className="text-xs text-slate-500 font-medium">
                    ({reviews.length} {reviews.length === 1 ? 'review' : 'reviews'})
                </span>
            </div>

            {/* Reviews List */}
            <div className="space-y-5">
                {displayedReviews.map((rev, index) => {
                    const userAvatar = rev?.user?.image || rev?.user?.avatar;
                    const firstName = rev?.user?.firstName || rev?.user?.name || "Customer";
                    const lastName = rev?.user?.lastName || "";
                    const fullName = `${firstName} ${lastName}`.trim();
                    const firstLetter = firstName.charAt(0).toUpperCase();

                    return (
                        <div key={rev?._id || index} className="border-b border-slate-100 pb-5 space-y-2.5 last:border-b-0">
                            
                            <div className="flex items-center justify-between gap-2">
                                
                                <div className="flex items-center gap-3">
                                    {userAvatar ? (
                                        <img 
                                            src={userAvatar} 
                                            alt={fullName} 
                                            className="w-9 h-9 rounded-full object-cover border border-slate-200 shadow-2xs shrink-0" 
                                        />
                                    ) : (
                                        <div className="w-9 h-9 rounded-full bg-slate-800 text-white font-bold text-xs flex items-center justify-center shadow-2xs shrink-0">
                                            {firstLetter}
                                        </div>
                                    )}

                                    <div>
                                        <div className="flex items-center gap-1.5 flex-wrap">
                                            <span className="font-bold text-xs sm:text-sm text-slate-900 leading-none">
                                                {fullName}
                                            </span>
                                            
                                            <span className="inline-flex items-center gap-1 text-emerald-700 text-[10px] font-semibold bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200/80">
                                                <FaCheckCircle className="text-[9px] text-emerald-600" /> 
                                                <span>Verified</span>
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {rev?.rating && (
                                    <div className="flex items-center gap-1 bg-emerald-700 text-white px-2 py-0.5 rounded-md shadow-2xs shrink-0">
                                        <span className="text-xs font-bold leading-none">{Number(rev.rating).toFixed(1)}</span>
                                        <FaStar className="text-[10px] text-white fill-white" />
                                    </div>
                                )}
                            </div>

                            <p className={`text-xs sm:text-sm text-slate-700 font-normal leading-relaxed pl-12 ${limit ? 'line-clamp-2' : ''}`}>
                                {rev?.comment || rev?.text || rev?.review || "No detailed review provided."}
                            </p>
                        </div>
                    );
                })}
            </div>

            {/* Read All Reviews Button */}
            {limit && reviews.length > limit && (
                <button
                    onClick={() => navigate(`/product-reviews/${productId}`)}
                    className="mt-6 w-full py-2.5 px-4 text-xs sm:text-sm font-semibold text-slate-800 bg-slate-50 border border-slate-200 rounded-xl hover:bg-slate-100 hover:text-slate-900 transition-all flex items-center justify-center gap-2 shadow-2xs cursor-pointer"
                >
                    <span>Read All Reviews</span>
                    <FaArrowRight className="text-[11px] text-slate-500" />
                </button>
            )}
        </div>
    )
}

export default RatingReviewCard