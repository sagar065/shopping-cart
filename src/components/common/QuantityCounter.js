import { FaPlus, FaMinus, FaTrashAlt } from 'react-icons/fa';

const QuantityCounter = ({ quantity, stock, onUpdate, isCheckout = false }) => {
    const isDecreaseDisabled = isCheckout && quantity <= 1


   
    return (
        <div className="flex items-center border border-slate-300 rounded-lg overflow-hidden bg-white shadow-2xs w-28 justify-between shrink-0">
            
            <button 
                onClick={() => {
                    if (!isDecreaseDisabled) {
                        onUpdate(quantity - 1)
                    }
                }}
                disabled={isDecreaseDisabled}
                className="px-2 py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-700 font-bold text-xs transition-all cursor-pointer active:scale-95 flex items-center justify-center flex-1 disabled:opacity-40 disabled:cursor-not-allowed"
                title={isCheckout ? "Minimum quantity is 1" : (quantity === 1 ? "Remove Item" : "Decrease Quantity")}
            >
                {(!isCheckout && quantity === 1) ? (
                    <FaTrashAlt className="text-rose-500 text-xs" />
                ) : (
                    <FaMinus className="text-slate-700 text-xs" />
                )}
            </button>

            <span className="px-2 py-1.5 text-xs font-black text-slate-900 select-none text-center min-w-[28px]">
                {quantity}
            </span>

            <button 
                onClick={() => onUpdate(quantity + 1)}
                disabled={quantity >= stock}
                className="px-2 py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-700 font-bold text-xs transition-all cursor-pointer active:scale-95 flex items-center justify-center flex-1 disabled:opacity-40 disabled:cursor-not-allowed"
                title="Increase Quantity"
            >
                <FaPlus className="text-slate-700 text-xs" />
            </button>
        </div>
    )
}

export default QuantityCounter