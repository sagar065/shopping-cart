import { getAllProduct } from '../services/operations/productAPI';
import { useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useSearchParams } from 'react-router-dom';
import ProductCard from "../components/products/productCard";
import ProductsSkeleton from "../components/products/ProductsSkeleton";

const AllProducts = () => {
  const dispatch = useDispatch()
  const [searchParams, setSearchParams] = useSearchParams()
  const { products, loading } = useSelector((state) => state.products || { products: [] })

  const searchQuery = (searchParams.get("search") || "").trim()

  useEffect(() => {
    dispatch(getAllProduct())
  }, [dispatch])

  const filteredProducts = useMemo(() => {
    if (!Array.isArray(products)) return []
    const query = searchQuery.toLowerCase()
    if (!query) return products

    return products.filter((product) => {
      const name = String(product?.name || product?.title || "").toLowerCase()
      const brand = String(product?.brand || "").toLowerCase()
      const category = String(
        product?.category?.name || product?.category || ""
      ).toLowerCase()

      return (
        name.includes(query) ||
        brand.includes(query) ||
        category.includes(query)
      )
    })
  }, [products, searchQuery])

  const handleClearSearch = () => {
    setSearchParams({})
  }

  return (
    <div className="bg-slate-50 min-h-[calc(100vh-80px)] py-8 px-4 sm:px-6 lg:px-8 pb-24 sm:pb-24 md:pb-10">
      <div className="max-w-7xl mx-auto">

        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              {searchQuery ? `Results for "${searchQuery}"` : "Explore All Products"}
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              {searchQuery
                ? `Found ${filteredProducts.length} matching product${filteredProducts.length === 1 ? "" : "s"}.`
                : "Discover our exclusive collection handpicked just for you."}
            </p>
          </div>

          {searchQuery && (
            <button
              type="button"
              onClick={handleClearSearch}
              className="self-start sm:self-auto rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              Clear Search
            </button>
          )}
        </div>

        <div>
          {loading ? (
            <ProductsSkeleton />
          ) : filteredProducts.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
              {filteredProducts.map((product) => (
                <ProductCard key={product._id || product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl border border-slate-200 shadow-sm text-center">
              <svg className="w-16 h-16 text-slate-300 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
              </svg>
              <h3 className="text-lg font-semibold text-slate-700">No Products Found</h3>
              <p className="text-sm text-slate-400 mt-1">
                {searchQuery
                  ? `No products matched "${searchQuery}". Try a different keyword.`
                  : "We couldn't find any products at the moment. Please check back later."}
              </p>
              {searchQuery && (
                <button
                  type="button"
                  onClick={handleClearSearch}
                  className="mt-4 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 cursor-pointer"
                >
                  Show All Products
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default AllProducts;