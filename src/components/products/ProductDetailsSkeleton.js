const ProductDetailsSkeleton = () => {
  return (
    <div className="bg-gray-100 min-h-screen py-4 md:py-6 px-2 md:px-8 animate-pulse">
      <div className="max-w-6xl mx-auto bg-white rounded-lg shadow-sm p-4 md:p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* Left Side: Product Image and Action Buttons */}
          <div className="flex flex-col items-center">
            {/* Main Product Image Skeleton */}
            <div className="w-full h-80 md:h-[400px] bg-gray-200 rounded-lg mb-4"></div>
            
            {/* Buttons Skeleton (ADD TO CART & BUY NOW) */}
            <div className="flex gap-4 w-full mt-2">
              <div className="h-12 bg-gray-200 rounded flex-1"></div>
              <div className="h-12 bg-gray-200 rounded flex-1"></div>
            </div>
          </div>

          {/* Right Side: Product Details */}
          <div className="flex flex-col space-y-4">
            {/* Product Title Skeleton */}
            <div className="h-8 bg-gray-200 rounded w-3/4"></div>

            {/* Price and Discount Skeleton */}
            <div className="flex items-center space-x-3">
              <div className="h-8 bg-gray-200 rounded w-24"></div>
              <div className="h-6 bg-gray-200 rounded w-16"></div>
              <div className="h-6 bg-gray-200 rounded w-16"></div>
            </div>

            <div className="border-t border-gray-100 my-2 pt-4 space-y-3">
              {/* Delivery Location / Pincode Skeleton */}
              <div className="h-5 bg-gray-200 rounded w-1/2"></div>
              
              {/* Address / Delivery Status Skeleton */}
              <div className="h-4 bg-gray-200 rounded w-2/3"></div>
              <div className="h-4 bg-gray-200 rounded w-1/3"></div>
            </div>

            {/* Specifications / Description Skeleton */}
            <div className="border-t border-gray-100 my-2 pt-4 space-y-2">
              <div className="h-6 bg-gray-200 rounded w-1/2 mb-2"></div>
              <div className="h-4 bg-gray-200 rounded w-full"></div>
              <div className="h-4 bg-gray-200 rounded w-4/5"></div>
            </div>

            {/* Ratings and Reviews Skeleton */}
            <div className="border-t border-gray-100 my-2 pt-4 space-y-3">
              <div className="h-6 bg-gray-200 rounded w-2/5"></div>
              <div className="flex items-center space-x-3 pt-2">
                <div className="w-10 h-10 bg-gray-200 rounded-full"></div>
                <div className="space-y-1 flex-1">
                  <div className="h-4 bg-gray-200 rounded w-1/3"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/4"></div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetailsSkeleton;