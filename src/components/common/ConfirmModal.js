import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { FiAlertTriangle, FiX } from "react-icons/fi";





const ConfirmModal = ({
  isOpen,
  onClose,
  onConfirm,
  title = "Are you sure?",
  message = "This action cannot be undone.",
  confirmText = "Delete",
  cancelText = "Cancel",
  itemName = "",
  requireTextMatch = "",
  loading = false,
}) => {
  const [typedText, setTypedText] = useState("")

  useEffect(() => {
    if (!isOpen) setTypedText("")
  }, [isOpen])

  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && !loading) onClose()
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [isOpen, loading, onClose])

  if (!isOpen) return null

  const isMatchValid = !requireTextMatch || typedText.trim() === requireTextMatch

  const handleConfirm = async () => {
    if (!isMatchValid || loading) return
    await onConfirm()
  }

  return createPortal(
    <>
      <div
        className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs"
        onClick={(e) => {
          e.stopPropagation()
          if (!loading) onClose()
        }}
      />

      <div
        role="dialog"
        aria-modal="true"
        className="fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 -translate-y-1/2 space-y-4 rounded-2xl border border-slate-800 bg-slate-900 p-5 text-slate-100 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-rose-500/30 bg-rose-500/15 text-rose-400">
              <FiAlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-100">{title}</h4>
              <p className="mt-0.5 text-xs text-slate-400">{message}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            aria-label="Close modal"
            className="cursor-pointer rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-slate-200 disabled:opacity-50"
          >
            <FiX className="h-4 w-4" />
          </button>
        </div>

        {itemName && (
          <div className="break-words rounded-xl border border-slate-800 bg-slate-950/70 px-3 py-2 text-xs text-slate-300">
            <span className="text-slate-500">Target: </span>
            <span className="font-medium text-slate-100">{itemName}</span>
          </div>
        )}

        {requireTextMatch && (
          <div>
            <label className="mb-1 block text-xs text-slate-400">
              Type{" "}
              <span className="font-semibold text-rose-400">
                {requireTextMatch}
              </span>{" "}
              to confirm
            </label>
            <input
              type="text"
              value={typedText}
              onChange={(e) => setTypedText(e.target.value)}
              disabled={loading}
              className="w-full rounded-xl border border-slate-700 bg-slate-950/80 px-3 py-2 text-xs text-slate-100 focus:border-rose-500 focus:outline-none"
            />
          </div>
        )}

        <div className="flex justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="cursor-pointer rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700 disabled:opacity-50"
          >
            {cancelText}
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={loading || !isMatchValid}
            className="flex min-w-[76px] cursor-pointer items-center justify-center rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-rose-500 disabled:opacity-50"
          >
            {loading ? "Processing..." : confirmText}
          </button>
        </div>
      </div>
    </>,
    document.body
  )
}

export default ConfirmModal;