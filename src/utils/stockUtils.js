export const getStockWarning = (stock) => {
    if (stock <= 0) {
        return {
            text: "Out of Stock!",
            className: "text-rose-600 bg-rose-50 border-rose-200"
        };
    } else if (stock < 5) {
        return {
            text: `Hurry, Only ${stock} left!`,
            className: "text-amber-600 bg-amber-50 border-amber-200"
        };
    } else if (stock < 10) {
        return {
            text: "Only few left!",
            className: "text-orange-600 bg-orange-50 border-orange-200"
        }
    }
    return null;
}