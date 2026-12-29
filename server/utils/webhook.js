const Order = require("../models/Order");

const FINAL_STATUSES = new Set(["Cancelled", "Delivered"]);

const mapShiprocketStatus = (rawStatus = "") => {
  const s = String(rawStatus || "").toUpperCase().trim();
  if (!s) return "Processing";
  if (s.includes("CANCEL")) return "Cancelled";
  if (s.includes("DELIVER") && !s.includes("OUT FOR")) return "Delivered";
  if (s.includes("OUT FOR") || s.includes("OUT_FOR_DELIVERY")) {
    return "Out for delivery";
  }
  if (s.includes("SHIP") || s.includes("TRANSIT")) return "Shipped";
  return "Processing";
};

exports.shiprocketWebhook = async (req, res) => {
  try {
    const { order_id, current_status } = req.body;

    if (!order_id || !current_status) {
      return res.status(400).json({
        success: false,
        message: "Missing order_id or current_status",
      });
    }

    const existingOrder = await Order.findOne({ shiprocketOrderId: order_id });
    if (!existingOrder) {
      return res.status(404).json({
        success: false,
        message: "Order not found for Shiprocket order ID",
      });
    }

    if (FINAL_STATUSES.has(existingOrder.orderStatus)) {
      return res.status(200).json({
        success: true,
        message: `Order is already ${existingOrder.orderStatus}; status locked`,
        orderStatus: existingOrder.orderStatus,
      });
    }

    const nextStatus = mapShiprocketStatus(current_status);

    const updatedOrder = await Order.findOneAndUpdate(
      { _id: existingOrder._id },
      { orderStatus: nextStatus },
      { new: true }
    );

    const io = req.app.get("io");
    if (io && updatedOrder) {
      io.emit("orderStatusUpdated", {
        orderId: updatedOrder._id,
        orderStatus: updatedOrder.orderStatus,
      });
    }

    return res.status(200).json({
      success: true,
      orderStatus: updatedOrder.orderStatus,
    });
  } catch (error) {
    console.error("Webhook Error:", error);
    return res.status(500).send("Server Error");
  }
};