const CartSkeleton = () => {
    return (
        <div className="max-w-6xl mx-auto p-4 md:p-6 animate-pulse">
            {/* 🟢 Header Skeleton */}
            <div className="mb-6 space-y-2">
                <div className="h-7 bg-slate-200 rounded w-48"></div>
                <div className="h-4 bg-slate-200 rounded w-36"></div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Side: Cart Items List Skeleton */}
                <div className="lg:col-span-2 space-y-4">
                    {[...Array(3)].map((_, index) => (
                        <div key={index} className="bg-white p-4 rounded-lg border border-slate-200 flex gap-4 items-center">
                            {/* Image */}
                            <div className="w-20 h-20 bg-slate-200 rounded-md shrink-0"></div>
                            
                            {/* Details */}
                            <div className="flex-1 space-y-2">
                                <div className="h-4 bg-slate-200 rounded w-3/4"></div>
                                <div className="h-3 bg-slate-200 rounded w-1/4"></div>
                                <div className="h-4 bg-slate-200 rounded w-1/3 mt-2"></div>
                            </div>

                            {/* Quantity / Action */}
                            <div className="w-20 h-8 bg-slate-200 rounded shrink-0"></div>
                        </div>
                    ))}
                </div>

                {/* Right Side: Price Summary Card Skeleton */}
                <div className="bg-white p-5 rounded-lg border border-slate-200 h-fit space-y-4">
                    <div className="h-5 bg-slate-200 rounded w-1/2"></div>
                    
                    <div className="space-y-3 border-y py-4">
                        <div className="flex justify-between">
                            <div className="h-3 bg-slate-200 rounded w-20"></div>
                            <div className="h-3 bg-slate-200 rounded w-8"></div>
                        </div>
                        <div className="flex justify-between">
                            <div className="h-3 bg-slate-200 rounded w-24"></div>
                            <div className="h-3 bg-slate-200 rounded w-12"></div>
                        </div>
                        <div className="flex justify-between pt-2">
                            <div className="h-4 bg-slate-200 rounded w-24"></div>
                            <div className="h-4 bg-slate-200 rounded w-16"></div>
                        </div>
                    </div>

                    <div className="h-10 bg-slate-200 rounded w-full"></div>
                </div>
            </div>
        </div>
    );
};

export default CartSkeleton;