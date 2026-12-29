import { calculateCheckoutSummary } from "../../utils/priceUtils";
import { getStockWarning } from "../../utils/stockUtils"; 
import QuantityCounter from '../../components/common/QuantityCounter';
import ProductRatingBadge from "../../components/common/ProductRatingBadge";




const CheckoutOrderItem = ({ 
    buyNowItem, 
    quantity, 
    stock, 
    handleUpdateQuantity 
}) => {
    const { 
        totalOriginalPrice, 
        totalSellingPrice, 
        discountPercent 
    } = calculateCheckoutSummary(buyNowItem, quantity)

    const stockWarning = getStockWarning(stock)
    
    


    return (
        <div className="bg-white p-4 sm:p-5 rounded-2xl shadow-xs border border-slate-200 flex gap-3 sm:gap-4 items-start justify-between">
            
            <div className="flex flex-col items-center gap-3 shrink-0">
                <div className="w-20 h-24 sm:w-24 sm:h-28 bg-slate-100 rounded-xl overflow-hidden border border-slate-200 shrink-0 shadow-xs">
                    <img 
                        src={buyNowItem?.images?.[0] || buyNowItem?.image} 
                        alt={buyNowItem?.name} 
                        className="w-full h-full object-cover" 
                    />
                </div>

                <div className="flex sm:hidden">
                    <QuantityCounter 
                        quantity={quantity} 
                        stock={stock} 
                        isCheckout={true}
                        onUpdate={(newQty) => handleUpdateQuantity(newQty)} 
                    />
                </div>
            </div>

            <div className="flex-1 space-y-1.5 min-w-0 pr-1">
                <h3 className="text-xs sm:text-sm font-bold text-slate-900 line-clamp-2 leading-snug">
                    {buyNowItem?.name || buyNowItem?.title || "Product Name"}
                </h3>

                <div className="flex flex-wrap items-center gap-2 pt-0.5">
                    {buyNowItem?.size && (
                        <span className="text-[11px] font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                            Size: {buyNowItem.size}
                        </span>
                    )}

                    <ProductRatingBadge item={buyNowItem}/>
                </div>

                <div className="flex flex-wrap items-baseline gap-2 pt-1">
                    <span className="text-sm sm:text-base font-black text-slate-900 tracking-tight">
                        ₹{totalSellingPrice?.toLocaleString("en-IN")}
                    </span>
                    {totalOriginalPrice > totalSellingPrice && (
                        <div className="flex items-center gap-1.5">
                            <span className="text-xs text-slate-400 line-through font-bold">
                                ₹{totalOriginalPrice?.toLocaleString("en-IN")}
                            </span>
                            <span className="text-[10px] font-extrabold text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded">
                                {discountPercent}% OFF
                            </span>
                        </div>
                    )}
                </div>

                {stockWarning && (
                    <div className={`mt-1.5 text-[10px] sm:text-[11px] font-bold ${stockWarning.className} inline-block w-fit`}>
                        {stockWarning.text}
                    </div>
                )}
            </div>

            <div className="hidden sm:flex flex-col items-end shrink-0 pt-1">
                <QuantityCounter 
                    quantity={quantity} 
                    stock={stock} 
                    isCheckout={true}
                    onUpdate={(newQty) => handleUpdateQuantity(newQty)} 
                />
            </div>

        </div>
    )
}

export default CheckoutOrderItem