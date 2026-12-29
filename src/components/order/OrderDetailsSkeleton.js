const OrderDetailsSkeleton = () => (
  <div className="max-w-4xl mx-auto p-4 space-y-4 pb-20 animate-pulse">
    <div className="bg-white border rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-start gap-3">
        <div className="w-8 h-8 rounded-xl bg-gray-200 mt-0.5 shrink-0" />
        <div className="space-y-2">
          <div className="h-5 w-32 bg-gray-200 rounded-md" />
          <div className="h-3 w-48 bg-gray-200 rounded-md" />
          <div className="h-3 w-40 bg-gray-200 rounded-md" />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="h-9 w-28 bg-gray-200 rounded-xl" />
        <div className="h-9 w-28 bg-gray-200 rounded-xl" />
        <div className="h-9 w-36 bg-gray-200 rounded-xl" />
      </div>
    </div>

    <div className="bg-white border rounded-2xl p-4 space-y-3">
      <div className="h-3 w-28 bg-gray-200 rounded-md" />

      {[1, 2].map((item) => (
        <div
          key={item}
          className="flex items-center justify-between gap-3 border-b last:border-b-0 pb-2.5"
        >
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-xl bg-gray-200 shrink-0" />
            <div className="space-y-2">
              <div className="h-4 w-44 bg-gray-200 rounded-md" />
              <div className="h-3 w-24 bg-gray-200 rounded-md" />
            </div>
          </div>
          <div className="h-4 w-14 bg-gray-200 rounded-md" />
        </div>
      ))}

      <div className="pt-2 border-t space-y-2">
        <div className="flex justify-between">
          <div className="h-3.5 w-24 bg-gray-200 rounded-md" />
          <div className="h-3.5 w-14 bg-gray-200 rounded-md" />
        </div>
        <div className="flex justify-between">
          <div className="h-3.5 w-32 bg-gray-200 rounded-md" />
          <div className="h-3.5 w-12 bg-gray-200 rounded-md" />
        </div>
        <div className="flex justify-between pt-2 border-t">
          <div className="h-4 w-28 bg-gray-200 rounded-md" />
          <div className="h-4 w-20 bg-gray-200 rounded-md" />
        </div>
      </div>
    </div>

    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <div className="bg-white border rounded-2xl p-4 space-y-2">
        <div className="h-3 w-32 bg-gray-200 rounded-md mb-2" />
        <div className="h-4 w-36 bg-gray-200 rounded-md" />
        <div className="h-3.5 w-full bg-gray-200 rounded-md" />
        <div className="h-3.5 w-4/5 bg-gray-200 rounded-md" />
      </div>

      <div className="bg-white border rounded-2xl p-4 space-y-2">
        <div className="h-3 w-28 bg-gray-200 rounded-md mb-2" />
        <div className="h-4 w-36 bg-gray-200 rounded-md" />
        <div className="h-4 w-28 bg-gray-200 rounded-md" />
        <div className="h-3 w-48 bg-gray-200 rounded-md" />
      </div>
    </div>
  </div>
)

export default OrderDetailsSkeleton;