import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { FiRefreshCw, FiPlus, FiSearch, FiX } from "react-icons/fi";
import {
  deleteProduct,
  fetchAllProduct,
} from "../../services/operations/Admin/adminProductAPI";
import {
  setSelectedProduct,
  clearSelectedProduct,
} from "../../redux/slices/Admin/adminProductSlice";
import ProductFormModal from "../../components/admin/products/ProductFormModal";
import StockUpdateModal from "../../components/admin/products/StockUpdateModal";
import ConfirmModal from "../../components/common/ConfirmModal";






const AdminProducts = () => {
  const dispatch = useDispatch()
  const { token } = useSelector((state) => state.auth || {})
  const { products, selectedProduct, loading, error } = useSelector(
    (state) => state.adminProduct
  )

  const [searchQuery, setSearchQuery] = useState("")
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [isStockOpen, setIsStockOpen] = useState(false)
  const [productToDelete, setProductToDelete] = useState(null)

  const handleRefresh = () => {
    dispatch(fetchAllProduct())
  }

  useEffect(() => {
    dispatch(fetchAllProduct())
  }, [dispatch])

  const filteredProducts = useMemo(() => {
    const words = searchQuery.trim().toLowerCase().split(/\s+/).filter(Boolean)
    if (words.length === 0) return products

    return products.filter((product) => {
      const name = String(product?.name || "").toLowerCase().replace(/\s+/g, " ")
      return words.every((word) => name.includes(word))
    })
  }, [products, searchQuery])

  const openCreateModal = () => {
    dispatch(clearSelectedProduct())
    setIsFormOpen(true)
  }

  const openEditModal = (product) => {
    dispatch(setSelectedProduct(product))
    setIsFormOpen(true)
  }

  const openStockModal = (product) => {
    dispatch(setSelectedProduct(product))
    setIsStockOpen(true)
  }

  const handleDeleteClick = (product) => {
    setProductToDelete(product)
  }

  const handleConfirmDelete = async () => {
    if (!productToDelete?._id) return
    try {
      await dispatch(deleteProduct(token, productToDelete._id))
    } finally {
      setProductToDelete(null)
    }
  }

  
  
  
  
  return (
    <div className="pb-20">
      {/* Header */}
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
            Admin Products
          </h1>
          <p className="text-xs sm:text-sm text-gray-500">
            Showing {filteredProducts.length} of {products.length} products
          </p>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={loading}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3.5 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 cursor-pointer"
          >
            <FiRefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>

          <button
            type="button"
            onClick={openCreateModal}
            disabled={loading}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 rounded-lg bg-black px-4 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:opacity-50 cursor-pointer"
          >
            <FiPlus className="w-4 h-4" />
            <span>Add Product</span>
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="mb-4 relative">
        <FiSearch className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search product by name..."
          className="w-full sm:max-w-md rounded-lg border border-gray-300 bg-white pl-10 pr-9 py-2 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:border-blue-500"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery("")}
            aria-label="Clear search"
            className="text-gray-400 hover:text-gray-700 absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer"
          >
            <FiX className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* Loading State */}
      {loading && products.length === 0 && (
        <div className="rounded-lg border bg-white p-6 text-center text-sm text-gray-500">
          Loading products...
        </div>
      )}

      {/* Mobile Card View */}
      <div className="space-y-3 md:hidden">
        {filteredProducts.map((product) => (
          <div
            key={product._id}
            className="rounded-xl border border-gray-200 bg-white p-3.5 shadow-sm"
          >
            <div className="flex items-start gap-3">
              <img
                src={product.images?.[0] || ""}
                alt={product.name}
                className="h-16 w-16 shrink-0 rounded-lg border object-cover bg-gray-100"
              />
              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-semibold text-gray-900 truncate">
                  {product.name}
                </h3>
                <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-600">
                  <span className="font-medium text-gray-900">
                    ₹{product.price}
                  </span>
                  <span>Stock: {product.stock}</span>
                </div>
              </div>
            </div>

            <div className="mt-3 grid grid-cols-3 gap-2 pt-2.5 border-t border-gray-100">
              <button
                type="button"
                onClick={() => openEditModal(product)}
                disabled={loading}
                className="rounded-md border border-gray-300 bg-white py-1.5 text-xs font-medium text-gray-800 hover:bg-gray-50 disabled:opacity-50"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => openStockModal(product)}
                disabled={loading}
                className="rounded-md border border-blue-200 bg-blue-50 py-1.5 text-xs font-medium text-blue-700 hover:bg-blue-100 disabled:opacity-50"
              >
                Stock
              </button>
              <button
                type="button"
                onClick={() => handleDeleteClick(product)}
                disabled={loading}
                className="rounded-md border border-red-200 bg-red-50 py-1.5 text-xs font-medium text-red-600 hover:bg-red-100 disabled:opacity-50"
              >
                Delete
              </button>
            </div>
          </div>
        ))}

        {!loading && filteredProducts.length === 0 && (
          <div className="rounded-xl border bg-white p-6 text-center text-sm text-gray-500">
            {searchQuery.trim()
              ? `No products matching "${searchQuery.trim()}"`
              : "No products found"}
          </div>
        )}
      </div>

      {/* Desktop Table View */}
      <div className="hidden md:block overflow-x-auto rounded-xl border border-gray-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-gray-50 text-gray-700">
            <tr>
              <th className="p-3">Image</th>
              <th className="p-3">Name</th>
              <th className="p-3">Price</th>
              <th className="p-3">Stock</th>
              <th className="p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredProducts.map((product) => (
              <tr key={product._id} className="border-b last:border-b-0">
                <td className="p-3">
                  <img
                    src={product.images?.[0] || ""}
                    alt={product.name}
                    className="h-12 w-12 rounded-lg border object-cover bg-gray-100"
                  />
                </td>
                <td className="p-3 font-medium text-gray-900">
                  {product.name}
                </td>
                <td className="p-3">₹{product.price}</td>
                <td className="p-3">{product.stock}</td>
                <td className="p-3">
                  <div className="flex items-center gap-2 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => openEditModal(product)}
                      disabled={loading}
                      className="rounded-md border border-gray-300 px-2.5 py-1 text-xs font-medium hover:bg-gray-50 disabled:opacity-50"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => openStockModal(product)}
                      disabled={loading}
                      className="rounded-md border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700 hover:bg-blue-100 disabled:opacity-50"
                    >
                      Stock
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteClick(product)}
                      disabled={loading}
                      className="rounded-md border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-medium text-red-600 hover:bg-red-100 disabled:opacity-50"
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}

            {!loading && filteredProducts.length === 0 && (
              <tr>
                <td colSpan={5} className="p-5 text-center text-gray-500">
                  {searchQuery.trim()
                    ? `No products matching "${searchQuery.trim()}"`
                    : "No products found"}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <ProductFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        product={selectedProduct}
      />

      <StockUpdateModal
        isOpen={isStockOpen}
        onClose={() => setIsStockOpen(false)}
        product={selectedProduct}
      />

      <ConfirmModal
        isOpen={Boolean(productToDelete)}
        onClose={() => setProductToDelete(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Product?"
        message="This product will be permanently removed from your store. This action cannot be undone."
        itemName={productToDelete?.name || ""}
        confirmText="Delete Product"
        cancelText="Cancel"
        loading={loading}
      />
    </div>
  )
}

export default AdminProducts;