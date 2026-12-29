import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { useDispatch, useSelector } from "react-redux";
import { createProduct, updateProduct } from "../../../services/operations/Admin/adminProductAPI";
import { clearSelectedProduct } from "../../../redux/slices/Admin/adminProductSlice";





const ProductFormModal = ({ isOpen, onClose, product = null }) => {
  const dispatch = useDispatch()
  const { token } = useSelector((state) => state.auth || {})
  const { loading } = useSelector((state) => state.adminProduct)

  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [price, setPrice] = useState("")
  const [stock, setStock] = useState("")
  const [images, setImages] = useState([])
  const [existingImages, setExistingImages] = useState([])
  const [imageError, setImageError] = useState("")

  const isEdit = Boolean(product?._id)

  useEffect(() => {
    if (product) {
      setName(product.name || "")
      setDescription(product.description || "")
      setPrice(product.price ?? "")
      setStock(product.stock ?? "")
      setExistingImages(Array.isArray(product.images) ? product.images : [])
      setImages([])
      setImageError("")
    } else {
      setName("")
      setDescription("")
      setPrice("")
      setStock("")
      setExistingImages([])
      setImages([])
      setImageError("")
    }
  }, [product, isOpen])

  const imagePreviews = useMemo(() => {
    return images.map((file, index) => ({
      id: `${file.name}-${file.size}-${file.lastModified}-${index}`,
      name: file.name,
      url: URL.createObjectURL(file),
    }))
  }, [images])

  useEffect(() => {
    return () => {
      imagePreviews.forEach((item) => URL.revokeObjectURL(item.url))
    }
  }, [imagePreviews])

  if (!isOpen) return null

  const handleClose = () => {
    dispatch(clearSelectedProduct())
    setImageError("")
    onClose()
  }

  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files || [])
    if (selectedFiles.length === 0) return

    setImages((prev) => [...prev, ...selectedFiles])
    setImageError("")
    e.target.value = ""
  }

  const handleRemoveNewImage = (indexToRemove) => {
    setImages((prev) => prev.filter((_, idx) => idx !== indexToRemove))
    setImageError("")
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!isEdit && images.length === 0) {
      setImageError("Please select at least one image.")
      return
    }

    const formData = new FormData()
    formData.append("name", name.trim())
    formData.append("description", description.trim())
    formData.append("price", String(parseInt(price, 10)))
    formData.append("stock", String(parseInt(stock, 10)))

    images.forEach((file) => {
      formData.append("images", file)
    })

    const res = isEdit
      ? await dispatch(updateProduct(token, product._id, formData))
      : await dispatch(createProduct(token, formData))

    if (res?.data?.success) {
      handleClose()
    }
  }

  return createPortal(
    <>
      <div
        className="fixed inset-0 z-50 bg-black/50"
        onClick={handleClose}
      />

      <div
        role="dialog"
        aria-modal="true"
        className="fixed left-1/2 top-1/2 z-50 w-[calc(100%-1.5rem)] sm:w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 max-h-[88dvh] flex flex-col rounded-2xl bg-white text-black shadow-2xl border border-gray-200 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-gray-200 px-4 sm:px-5 py-3.5 sm:py-4 shrink-0">
          <h2 className="text-base sm:text-lg font-semibold text-gray-900">
            {isEdit ? "Edit Product" : "Add Product"}
          </h2>
          <button
            type="button"
            onClick={handleClose}
            disabled={loading}
            aria-label="Close modal"
            className="rounded-lg px-2.5 py-1 text-sm font-medium text-gray-500 hover:bg-gray-100 hover:text-gray-800 disabled:opacity-50 cursor-pointer"
          >
            ✕
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto overflow-x-hidden px-4 py-4 sm:px-6 sm:py-5 space-y-4"
        >
          <div>
            <label className="mb-1.5 block text-xs sm:text-sm font-medium text-gray-700">
              Product Name
            </label>
            <input
              type="text"
              placeholder="Product name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full rounded-lg border border-gray-300 px-3.5 py-2 text-sm focus:border-black focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs sm:text-sm font-medium text-gray-700">
              Description
            </label>
            <textarea
              placeholder="Description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              rows={3}
              className="w-full rounded-lg border border-gray-300 px-3.5 py-2 text-sm focus:border-black focus:outline-none resize-y"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="mb-1.5 block text-xs sm:text-sm font-medium text-gray-700">
                Price (₹)
              </label>
              <input
                type="number"
                min="1"
                step="1"
                placeholder="Price"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                required
                className="w-full rounded-lg border border-gray-300 px-3.5 py-2 text-sm focus:border-black focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs sm:text-sm font-medium text-gray-700">
                Stock
              </label>
              <input
                type="number"
                min="0"
                step="1"
                placeholder="Stock"
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                required
                className="w-full rounded-lg border border-gray-300 px-3.5 py-2 text-sm focus:border-black focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-2.5">
            <label className="block text-xs sm:text-sm font-medium text-gray-700">
              Images
            </label>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleFileChange}
              className="block w-full text-xs sm:text-sm text-gray-700 file:mr-3 file:rounded-lg file:border file:border-gray-300 file:bg-gray-50 file:px-3.5 file:py-1.5 file:text-xs file:font-medium file:text-gray-800 hover:file:bg-gray-100 cursor-pointer"
            />

            {imageError && (
              <p className="text-xs text-rose-600 font-medium">{imageError}</p>
            )}

            {imagePreviews.length > 0 && (
              <div>
                <div className="mb-1.5 flex items-center justify-between text-xs text-gray-600">
                  <span>{imagePreviews.length} new image(s) selected</span>
                  <button
                    type="button"
                    onClick={() => setImages([])}
                    className="text-rose-600 hover:underline font-medium cursor-pointer"
                  >
                    Clear all
                  </button>
                </div>

                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                  {imagePreviews.map((item, idx) => (
                    <div
                      key={item.id}
                      className="relative aspect-square rounded-lg border border-gray-200 bg-gray-50 overflow-hidden"
                    >
                      <img
                        src={item.url}
                        alt={item.name}
                        className="h-full w-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveNewImage(idx)}
                        aria-label={`Remove ${item.name}`}
                        className="absolute top-1 right-1 flex h-6 w-6 items-center justify-center rounded-full bg-black/75 text-xs text-white hover:bg-rose-600 transition-colors cursor-pointer"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {isEdit && existingImages.length > 0 && (
              <div>
                <p className="mb-1.5 text-xs text-gray-500">
                  {images.length > 0
                    ? "Existing images (will be replaced on save):"
                    : "Current images (choose new ones only if replacing):"}
                </p>
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                  {existingImages.map((imgUrl, idx) => (
                    <div
                      key={`${imgUrl}-${idx}`}
                      className="aspect-square rounded-lg border border-gray-200 bg-gray-50 overflow-hidden opacity-85"
                    >
                      <img
                        src={imgUrl}
                        alt={`Existing ${idx + 1}`}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-4 border-t border-gray-100">
            <button
              type="button"
              onClick={handleClose}
              disabled={loading}
              className="w-full sm:w-auto rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="w-full sm:w-auto rounded-lg bg-black px-5 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:opacity-50 cursor-pointer"
            >
              {loading ? "Saving..." : isEdit ? "Update" : "Create"}
            </button>
          </div>
        </form>
      </div>
    </>,
    document.body
  )
}

export default ProductFormModal;