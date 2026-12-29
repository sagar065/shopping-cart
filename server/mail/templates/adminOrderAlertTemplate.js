const clientUrl = require("../../utils/clientUrl")

const adminOrderAlertEmail = (firstName, lastName, orderId, razorpay_payment_id, razorpay_order_id, totalAmount) => {
return `<!DOCTYPE html>
    <html>
    
    <head>
        <meta charset="UTF-8">
        <title>Order Alert</title>
        <style>
            body {
                background-color: #ffffff;
                font-family: Arial, sans-serif;
                font-size: 16px;
                line-height: 1.4;
                color: #333333;
                margin: 0;
                padding: 0;
            }
    
    
            .container {
                max-width: 600px;
                margin: 0 auto;
                padding: 20px;
                text-align: center;
            }
    
            .logo {
                max-width: 200px;
                margin-bottom: 20px;
            }
    
            .message {
                font-size: 18px;
                font-weight: bold;
                margin-bottom: 20px;
            }
    
            .body {
                font-size: 16px;
                margin-bottom: 20px;
            }
    
            .support {
                font-size: 14px;
                color: #999999;
                margin-top: 20px;
            }
    
            .highlight {
                font-weight: bold;
            }

           .button {
                display: inline-block;
				padding: 12px 24px;
				background-color: #FFD60A;
				color: #000814;
				text-decoration: none;
				border-radius: 8px;
				font-weight: bold;
				margin-top: 20px;
            }    
        </style>
    
    </head>
    
    <body>
        <div class="container">
           <a href="${clientUrl}"><img class="logo"
					src="https://www.graphicsfuel.com/wp-content/uploads/2012/01/shopping-cart-icon-515.png" alt="shopping Logo"></a>
            <div class="message">New Order Received</div>
            <div class="body">
                <p>Dear Admin,</p>
                <p>We have received a new order from <span class='highlight'>${firstName} ${lastName}</span></p>.
                <p>order ID: <b>${orderId}</b></p>
                <p>razorpay payment ID: <b>${razorpay_payment_id}</b></p>
                <p>razorpay order ID: <b>${razorpay_order_id}</b></p>
                <p>Total amount: <b>₹${totalAmount}</b></p>
                <a class="button" href="${clientUrl}/admin/orders?orderId=${orderId}">
                    view order details
                </a>
            </div>
            <div class="support">If you have any questions or need assistance, please feel free to reach out to us at <a
                    href="mailto:sagarbhandari243@gmail.com">sagarbhandari243@gmail.com</a>. We are here to help!</div>
        </div>
    </body>
    
    </html>`
}

module.exports = adminOrderAlertEmail
