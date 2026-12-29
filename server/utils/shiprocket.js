const axios = require("axios")
const shiprocketConfig = require("../config/shiprocket")



// ******************************
// Generate shiprocket token
// ******************************

const getShiprocketToken = async () => {
    try{
        const response = await axios.post(`${shiprocketConfig.baseUrl}/auth/login`, {
            email:shiprocketConfig.email,
            password:shiprocketConfig.password
        })

        return response.data.token
    }
    catch (error) {
        console.error("Shiprocket Authentication Failed", error.response?.data || error.message)
        throw error
    }
}



// ******************************
// Create shiprocket order
// ******************************

const createShiprocketOrder = async (order) => {
  try {

    const userAddress = order.shippingAddress
    if(!userAddress) {
        throw new error ("User address not found for this order")
    }
    
    const token = await getShiprocketToken();

    const payload = {
      order_id: order._id.toString(),
      order_date: new Date().toISOString().replace("T", " ").substring(0, 19),
      pickup_location: "Primary",
      billing_customer_name: order.user.firstName,
      billing_last_name: order.user.lastName || "",
      billing_address: userAddress.street,
      billing_city: userAddress.city,
      billing_pincode: userAddress.postalCode,
      billing_state: userAddress.state,
      billing_country: "India",
      billing_email: userAddress.email,
      billing_phone: userAddress.contactNumber,
      shipping_is_billing: true,
      order_items: order.items.map((item) => ({
        name: item.product?.name || "Product Item",
        sku: item.product?.sku || "SKU-DEFAULT",
        units: item.quantity,
        selling_price: item.priceAtPurchase,
        discount: 0,
        tax: 0,
      })),
      payment_method:"Prepaid",
      sub_total: order.totalAmount,
      length: 10,
      breadth: 10,
      height: 10,
      weight: 0.5
    };

    const response = await axios.post(
      `${shiprocketConfig.baseUrl}/orders/create/adhoc`,
      payload,
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      }
    );

    return response.data; 
  } catch (error) {
    console.error("Shiprocket Order Creation Failed:", error.response?.data || error.message);
    throw error;
  }
};


// ******************************
// Cancel shiprocket order
// ******************************

const cancelShiprocketOrder = async (shiprocketOrderId) => {
  
    try {

        const token = await getShiprocketToken()
        
        const response = await axios.post(
          `${shiprocketConfig.baseUrl}/orders/cancel`,
          { ids: [shiprocketOrderId] },
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
        return response.data;
    } 
    catch (error) {
      console.error("Shiprocket Cancellation Failed:", error.response?.data || error.message);
    }
}



// ******************************
// Track shiprocket order
// ******************************

const trackShiprocketOrder = async (awbCode) => {
  
    try {

        const token = await getShiprocketToken()
        
        const response = await axios.get(
          `${shiprocketConfig.baseUrl}/courier/track/awb/${awbCode}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
        return response.data;
    } 
    catch (error) {
      console.error("Shiprocket tracking Utility Error:", error.response?.data || error.message);
    }
}



// ************************************
// Track shiprocket expected delivery
// ************************************

const checkShiprocketServiceability = async ({ pickupPincode, deliveryPincode, weight, cod }) => {
  try {
    const token = await getShiprocketToken()
    
    const response = await axios.get(
      `${shiprocketConfig.baseUrl}/courier/serviceability/`,
      {
        params: {
          pickup_postcode: pickupPincode,
          delivery_postcode: deliveryPincode,
          weight: weight || 0.5,
          cod: cod ? 1 : 0,      
        },
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    )

    const courierData = response.data?.data

    if (courierData && courierData.available_courier_companies?.length > 0) {
      const bestCourier = courierData.available_courier_companies.reduce((prev, curr) => 
        prev.estimated_delivery_days < curr.estimated_delivery_days ? prev : curr
      )

      return {
        success: true,
        days: Number(bestCourier.estimated_delivery_days) || 5,
      }
    }

    return { success: false, days: 5 }
  } catch (error) {
    console.error("Shiprocket Serviceability Error:", error.response?.data || error.message);
    return { success: false, days: 5 }
  }
}


module.exports = {
  getShiprocketToken,
  createShiprocketOrder,
  cancelShiprocketOrder,
  trackShiprocketOrder,
  checkShiprocketServiceability
}