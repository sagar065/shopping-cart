const clientUrl = require("../../utils/clientUrl")


const paymentSuccessEmail = (firstName, lastName, totalAmount, razorpay_payment_id, orderId) => {
  return `<!DOCTYPE html>
    <html>
    
    <head>
        <meta charset="UTF-8">
        <title>Payment & order Confirmation</title>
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
            <div class="message">Payment & Order Confirmation</div>
            <div class="body">
                <p class="highlight">Dear ${firstName} ${lastName},</p>.
                <p>We have received a payment of ₹${totalAmount}</p>
                <p>razorpay payment id: ${razorpay_payment_id}</p>
                <p>Your Order ID is <b>${orderId}</b></p>
                <p>Thank you for your purchase! Your order has been successfully placed and is being processed.</p>
                <a class="button" href="${clientUrl}/order-details/${orderId}">
                    view order details
                </a>
            </div>
            <div class="support">If you have any questions or need assistance, please feel free to reach out to us at <a
                    href="mailto:sagarbhandari243@gmail.com">sagarbhandari243@gmail.com</a>. We are here to help!</div>
        </div>
    </body>
    
    </html>`
}

module.exports = paymentSuccessEmail
