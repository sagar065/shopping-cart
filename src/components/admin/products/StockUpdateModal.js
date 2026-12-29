import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { updateProductStock } from "../../../services/operations/Admin/adminProductAPI";
import { clearSelectedProduct } from "../../../redux/slices/Admin/adminProductSlice";




const StockUpdateModal = ({ isOpen, onClose, product = null }) => {
  const dispatch = useDispatch()
  const { token } = useSelector((state) => state.auth || {})
  const { loading } = useSelector((state) => state.adminProduct)

  const [stock, setStock] = useState("")

  useEffect(() => {
    if (product) {
      setStock(product.stock ?? 0)
    }
  }, [product, isOpen])

  if (!isOpen || !product) return null

  const handleClose = () => {
    dispatch(clearSelectedProduct())
    onClose()
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const numericStock = parseInt(stock, 10)
    if (Number.isNaN(numericStock) || numericStock < 0) return

    const res = await dispatch(updateProductStock(token, product._id, numericStock))
    if (res?.data?.success) {
      handleClose()
    }
  }

  
  
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-sm rounded-lg bg-white p-6 text-black shadow-lg">
        <h2 className="mb-2 text-lg font-semibold">Update Stock</h2>
        <p className="mb-4 text-sm text-gray-600">{product.name}</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="number"
            min="0"
            step="1"
            value={stock}
            onChange={(e) => setStock(e.target.value)}
            required
            className="w-full rounded border px-3 py-2"
          />

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={handleClose}
              disabled={loading}
              className="rounded border px-4 py-2"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="rounded bg-black px-4 py-2 text-white disabled:opacity-50"
            >
              {loading ? "Updating..." : "Save Stock"}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default StockUpdateModal;