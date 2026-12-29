export const getProductPrice = (product) => {
    const sellingPrice = Number(product?.price || product?.sellingPrice) || 0;
    const originalPrice = product?.originalPrice || product?.mrp || Math.round(sellingPrice * 2);

    const discountPercent =
        originalPrice > sellingPrice
        ? Math.round(((originalPrice - sellingPrice) / originalPrice) * 100)
        : 0;
 
    return { 
        sellingPrice, 
        originalPrice, 
        discountPercent 
    };
};

export const calculateCheckoutSummary = (items, quantity = 1) => {
    let totalOriginalPrice = 0
    let totalSellingPrice = 0  

    if (Array.isArray(items)) {
        items.forEach((cartItem) => {
            const product = cartItem.productId
            const qty = cartItem.quantity || 1
            
            if (product) {
                const prices = getProductPrice(product)
                
                totalSellingPrice += prices.sellingPrice * qty
                totalOriginalPrice += prices.originalPrice * qty
            }
        });
    } 
    else if (items && typeof items === 'object') {
        const prices = getProductPrice(items);

        totalSellingPrice = prices.sellingPrice * quantity
        totalOriginalPrice = prices.originalPrice * quantity
    }

    const discountAmount = totalOriginalPrice > totalSellingPrice 
                            ? totalOriginalPrice - totalSellingPrice 
                            : 0
    
    const discountPercent = totalOriginalPrice > 0 
                            ? Math.round((discountAmount / totalOriginalPrice) * 100) 
                            : 0

    const deliveryFee = totalSellingPrice >= 500 || totalSellingPrice === 0 ? 0 : 20
    
    const finalAmount = totalSellingPrice + deliveryFee

    return {
        totalOriginalPrice,  
        totalSellingPrice,   
        discountAmount,     
        discountPercent,     
        deliveryFee,         
        finalAmount         
    }
}