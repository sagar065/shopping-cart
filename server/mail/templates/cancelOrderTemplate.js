const clientUrl = require("../../utils/clientUrl")

const cancelOrderEmail = (firstName, lastName, orderId, totalAmount, refundId, razorpay_payment_id) => {
	return `<!DOCTYPE html>
	<html>
	
	<head>
		<meta charset="UTF-8">
		<title>Order Cancelled or Refund Initiated</title>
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
            <div class="message">Order Cancelled or Refund Initiated</div>
			<div class="body">
				<p>Dear User ,</p>
				<p class="highlight">${firstName} ${lastName}</p>
				<p>Your order with ID ${orderId} has been successfully cancelled.</p>
				
				<div style="background-color: #f8f9fa; padding: 15px; border-radius: 6px; margin: 20px 0; border: 1px solid #eee; text-align: left;">
					<p style="margin: 4px 0;"><strong>Refund Amount:</strong> ₹${totalAmount}</p>
					<p style="margin: 4px 0;"><strong>Refund ID:</strong> ${refundId || 'Processing'}</p>
					<p style="margin: 4px 0;"><strong>Payment ID:</strong> ${razorpay_payment_id}</p>
					<p style="margin: 4px 0;"><strong>Refund Destination:</strong> Original Payment Source (UPI / Card / NetBanking)</p>
					<p style="margin: 4px 0;"><strong>Estimated Credit Time:</strong> 5 to 7 Working Days</p>
        		</div>

       		<p style="font-size: 13px; color: #555; background: #fff3cd; padding: 10px; border-radius: 4px; border: 1px solid #ffeeba;">
            <i>Please note that banking processing times may vary depending on your bank. 
				If you don't receive the refund after 7 working days, feel free to contact us with your Refund ID.
			</i>
        	</p>
				<a href="${clientUrl}" class="button">Continue Shopping</a>
                <p style="margin-top: 30px; font-size: 12px; color: #777">
                    If you did not cancel this order, please ignore this email.
                </p>
			</div>
			<div class="support">If you have any questions or need assistance, please feel free to reach out to us at <a
					href="mailto:sagarbhandari243@gmail.com">sagarbhandari243@gmail.com</a>. We are here to help!</div>
		</div>
	</body>
	
	</html>`;
};

module.exports = cancelOrderEmail;
