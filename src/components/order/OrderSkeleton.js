
const OrdersSkeleton = () => {
  return (
    <div className="space-y-3">
      {[1, 2, 3, 4].map((n) => (
        <div key={n} className="bg-white border border-gray-200 rounded-2xl p-4 shadow-sm animate-pulse flex items-center space-x-3">
          <div className="w-16 h-16 bg-gray-200 rounded-xl shrink-0"></div>
          <div className="flex-1 space-y-2 py-1">
            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
            <div className="h-3 bg-gray-200 rounded w-1/2"></div>
            <div className="h-3 bg-gray-200 rounded w-1/4"></div>
          </div>
        </div>
      ))}
    </div>
  )
}

export default OrdersSkeleton