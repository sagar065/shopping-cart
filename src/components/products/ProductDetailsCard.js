import { useState, useRef } from "react";
import { useSelector } from "react-redux";
import { ACCOUNT_TYPE } from "../../utils/constants";
import { getProductPrice } from "../../utils/priceUtils";
import DeliveryDetailsSection from "./DeliveryDetailsSection"; 
import RatingReviewCard from "../../components/RatingAndReviews/RatingReviewCard";

import { Swiper, SwiperSlide } from 'swiper/react';
import { Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/pagination';

import { 
    FaStar, 
    FaShoppingCart, 
    FaArrowRight,
    FaCheck,
    FaBolt, 
    FaHeart, 
    FaRegHeart, 
    FaExclamationTriangle,
    FaChevronLeft, 
    FaChevronRight,
    FaChevronUp, 
    FaChevronDown
} from "react-icons/fa";




const ProductDetailsCard = ({
    product,
    reviews = [],               
    averageRating = 0,  
    totalReviews = 0,        
    isProductInCart,
    isProductInWishlist,          
    onAddToCart,
    onBuyNow,
    onToggleWishlist
}) => {
    
    const { user } = useSelector((state) => state.auth || {})
    const isAdmin = user?.accountType === ACCOUNT_TYPE.ADMIN
    
    const stock = product?.stock ?? 0
    const isOutOfStock = stock <= 0

    const [isDetailsOpen, setIsDetailsOpen] = useState(false)
    const swiperRef = useRef(null);

    const imageList = Array.isArray(product?.images) 
        ? product.images 
        : [product?.images || product?.image].filter(Boolean)

    const { sellingPrice, originalPrice, discountPercent } = getProductPrice(product)

    
    
    
    return (
        <div className="max-w-6xl mx-auto p-2 sm:p-5 md:p-8 grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-10 bg-white sm:rounded-2xl sm:shadow-lg sm:border sm:border-slate-200">
            
            <div className="md:col-span-5 flex flex-col items-center">
                <div className="w-full h-80 sm:h-96 md:h-[420px] rounded-2xl overflow-hidden relative bg-slate-50 border border-slate-200 shadow-inner group">
                    {!isAdmin && (
                        <button
                            onClick={onToggleWishlist}
                            className="absolute top-4 right-4 p-2.5 bg-white/95 backdrop-blur-md rounded-full shadow-lg z-20 border border-slate-200 text-xl cursor-pointer transition-all duration-300 ease-in-out"
                            title={isProductInWishlist ? "Remove from Wishlist" : "Add to Wishlist"}
                        >
                            {isProductInWishlist ? (
                                <FaHeart className="text-rose-600 text-xl hover:scale-110" />
                            ) : (
                                <FaRegHeart className="text-slate-600 hover:text-rose-600 hover:scale-110" />
                            )}
                        </button>

                    )}

                    <Swiper
                        modules={[Pagination]}
                        spaceBetween={0}
                        slidesPerView={1}
                        pagination={{ clickable: true }}
                        onBeforeInit={(swiper) => {
                            swiperRef.current = swiper
                        }}
                        className="w-full h-full"
                    >
                        {imageList.length > 0 ? (
                            imageList.map((img, idx) => (
                                <SwiperSlide key={idx} className="flex items-center justify-center bg-slate-50">
                                    <img src={img} alt={`${product?.name} - ${idx + 1}`} className="w-full h-full object-cover" />
                                </SwiperSlide>
                            ))
                        ) : (
                            <SwiperSlide className="flex items-center justify-center bg-slate-100 text-slate-400 text-xs font-bold">
                                <span>No images available</span>
                            </SwiperSlide>
                        )}
                    </Swiper>

                    {imageList.length > 1 && (
                        <>
                            <button
                                onClick={() => swiperRef.current?.slidePrev()}
                                className="absolute left-2.5 top-1/2 -translate-y-1/2 z-20 w-8 h-8 bg-slate-200/90 hover:bg-slate-300 text-slate-700 rounded-full flex items-center justify-center shadow-md transition-all cursor-pointer opacity-90 hover:opacity-100"
                            >
                                <FaChevronLeft size={12} />
                            </button>
                            <button
                                onClick={() => swiperRef.current?.slideNext()}
                                className="absolute right-2.5 top-1/2 -translate-y-1/2 z-20 w-8 h-8 bg-slate-200/90 hover:bg-slate-300 text-slate-700 rounded-full flex items-center justify-center shadow-md transition-all cursor-pointer opacity-90 hover:opacity-100"
                            >
                                <FaChevronRight size={12} />
                            </button>
                        </>
                    )}

                    {averageRating > 0 && (
                        <div className="absolute bottom-4 left-4 bg-white/95 backdrop-blur-md px-3.5 py-1.5 rounded-md shadow-md border border-slate-300 flex items-center gap-1.5 z-20 pointer-events-none">
                            <span className="text-xs font-black text-slate-900 flex items-center gap-1">
                                {averageRating} <FaStar className="text-emerald-600 text-xs" />
                            </span>
                            {totalReviews > 0 && (
                                <>
                                    <span className="text-slate-400 text-xs">|</span>
                                    <span className="text-[11px] font-bold text-slate-700">({totalReviews})</span>
                                </>
                            )}
                        </div> 
                    )}      
                </div>
                
                {!isAdmin && (   
                    <div className="flex flex-col sm:flex-row gap-3 w-full mt-6">
                        {isOutOfStock ? (
                            <div className="w-full py-3.5 px-4 bg-rose-50 border border-rose-300 text-rose-800 rounded-xl font-bold flex items-center justify-center gap-2 text-sm shadow-xs cursor-not-allowed select-none">
                                <FaExclamationTriangle className="text-rose-600 text-base shrink-0" />
                                <span>Currently Out of Stock</span>
                            </div>
                        ) : (
                            <>
                                <button
                                    onClick={onAddToCart}
                                    className={`w-full sm:flex-1 font-bold py-3.5 px-4 rounded-xl flex items-center justify-center gap-2 text-xs md:text-sm tracking-wide transition-all duration-200 shadow-sm active:scale-[0.98] uppercase cursor-pointer ${
                                        isProductInCart 
                                            ? "bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-200" 
                                            : "bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-200"
                                    }`}
                                >
                                    {isProductInCart ? (
                                        <>
                                            <FaCheck className="text-sm" />
                                            <span>Go to Cart</span>
                                            <FaArrowRight className="text-xs" />
                                        </>
                                    ) : (
                                        <>
                                            <FaShoppingCart className="text-sm" />
                                            <span>Add to Cart</span>
                                        </>
                                    )}
                                </button>

                                <button 
                                    onClick={onBuyNow}
                                    className="w-full sm:flex-1 bg-amber-500 hover:bg-amber-600 text-white font-bold py-3.5 px-4 rounded-xl flex items-center justify-center gap-2 text-xs md:text-sm tracking-wide uppercase transition-all duration-200 shadow-sm shadow-amber-200 active:scale-[0.98] cursor-pointer"
                                >
                                    <FaBolt className="text-sm" /> 
                                    <span>Buy Now</span>
                                </button>
                            </>
                        )}
                    </div>
                )}
            </div>

            <div className="md:col-span-7 flex flex-col justify-start">
                <h1 className="text-xl md:text-2xl font-semibold text-slate-900 leading-snug capitalize">
                    {product?.name}
                </h1>

                <div className="mt-3 flex flex-wrap items-baseline gap-2 sm:gap-2.5">
                    <span className="text-lg md:text-xl font-bold text-slate-900 tracking-tight">
                        ₹{sellingPrice?.toLocaleString("en-IN")}
                    </span>
                    {originalPrice > sellingPrice && (
                        <div className="flex items-center gap-2">
                            <span className="text-xs md:text-sm text-slate-400 line-through font-semibold">
                                ₹{originalPrice?.toLocaleString("en-IN")}
                            </span>
                            <span className="text-[10px] md:text-xs font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">
                                {discountPercent}% OFF
                            </span>
                        </div>
                    )}
                </div>

                <DeliveryDetailsSection/>

                <div className="border border-slate-300 rounded-xl overflow-hidden bg-white shadow-xs">
                    <button
                        onClick={() => setIsDetailsOpen(!isDetailsOpen)}
                        className="w-full flex items-center justify-between p-4 bg-slate-100/80 hover:bg-slate-200/60 transition-all text-xs md:text-sm font-extrabold text-slate-900 cursor-pointer"
                    >
                        <span>Product Details & Overview</span>
                        {isDetailsOpen ? <FaChevronUp className="text-slate-800" /> : <FaChevronDown className="text-slate-800" />}
                    </button>

                    {isDetailsOpen && (
                        <div className="p-4 text-xs md:text-sm text-slate-900 font-medium leading-relaxed border-t border-slate-200 bg-white">
                            <p className="text-slate-800 leading-normal whitespace-pre-line">
                                {product?.description || "No specific details available for this item."}
                            </p>
                        </div>
                    )}
                </div>

                <RatingReviewCard reviews={reviews} limit={5} />
            </div>
        </div>
    )
}

export default ProductDetailsCard;