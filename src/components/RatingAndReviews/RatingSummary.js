import { FaStar } from "react-icons/fa" 


const RatingSummary = ({ averageRating, totalReviews, reviewList=[] }) => {
    
    const getRatingCount = (star) => {
        return reviewList.filter(item => Math.round(item?.rating) === star).length
    }

  
    return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 bg-slate-50 p-5 rounded-xl border border-slate-200 mb-8 items-center">
                    
        {/* Left: Overall Big Rating */}
        <div className="flex flex-col items-center justify-center border-b md:border-b-0 md:border-r border-slate-200 pb-4 md:pb-0">
            <div className="flex items-center gap-2">
                <span className="text-4xl sm:text-5xl font-extrabold text-slate-900">
                    {averageRating}
                </span>
                <FaStar className="text-amber-400 text-3xl sm:text-4xl fill-amber-400" />
            </div>
            <p className="text-sm text-slate-600 font-medium mt-2">
                {totalReviews} Ratings & Reviews
            </p>
        </div>
    
        {/* Right: Star Rating Breakdown Progress Bars */}
        <div className="md:col-span-2 space-y-2">
            {[5, 4, 3, 2, 1].map((star) => {
                const count = getRatingCount(star)
                const percentage = totalReviews > 0 ? (count / totalReviews) * 100 : 0

                return (
                    <div key={star} className="flex items-center gap-3 text-xs sm:text-sm">
                        <div className="flex items-center gap-1 w-10 font-semibold text-slate-700">
                            <span>{star}</span>
                            <FaStar size={12} className="text-amber-400 fill-amber-400" />
                        </div>
                        <div className="flex-1 bg-slate-200 h-2.5 rounded-full overflow-hidden">
                            <div 
                                className={`h-full rounded-full ${
                                    star >= 4 ? 'bg-green-600' : star === 3 ? 'bg-amber-400' : 'bg-red-500'
                                }`}
                                style={{ width: `${percentage}%` }}
                            ></div>
                        </div>
                        <span className="w-10 text-right text-slate-800 font-semibold text-xs">
                            {count}
                        </span>
                    </div>
                )
            })}
        </div>
    </div>
  )
}

export default RatingSummary