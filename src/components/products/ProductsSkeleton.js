

const ProductsSkeleton = () => {
  return (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
          {[...Array(10)].map((_, index) => (
            <div key={index} className="bg-white p-3 rounded-lg border border-slate-200 animate-pulse flex flex-col gap-3">
              {/* Image Skeleton */}
              <div className="w-full aspect-square bg-slate-200 rounded-md"></div>
              {/* Title Skeleton */}
              <div className="h-4 bg-slate-200 rounded w-3/4"></div>
              {/* Description Skeleton */}
              <div className="h-3 bg-slate-200 rounded w-1/2"></div>
              {/* Price Skeleton */}
              <div className="h-5 bg-slate-200 rounded w-1/3 mt-1"></div>
            </div>
          ))}
        </div>
  )
}

export default ProductsSkeleton;