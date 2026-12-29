const clientUrl = require("../../utils/clientUrl")


const passwordUpdate = (firstName, lastName) => {
    return `<!DOCTYPE html>
    <html>
    <head>
        <meta charset="UTF-8">
        <title>Password Update Confirmation</title>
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

			.highlight {
                font-weight: bold;
            }
				
			.support { 
				font-size: 14px; 
				color: #999999; 
				margin-top: 20px; 
			}
        </style>
    </head>
    <body>
        <div class="container">
            <a href="${clientUrl}"><img class="logo"
					src="https://www.graphicsfuel.com/wp-content/uploads/2012/01/shopping-cart-icon-515.png" alt="shopping Logo"></a>
            <div class="message">Password Update Confirmation</div>
            <div class="body">
                <p class="highlight">Hey ${firstName} ${lastName},</p>
                <p>Your password has been successfully updated</p>
                <p>If you did not request this password change, please contact us immediately to secure your account.</p>
            </div>
            <div class="support">Reach out at <a href="mailto:sagarbhandari243@gmail.com">sagarbhandari243@gmail.com</a>.</div>
        </div>
    </body>
    </html>`;
};


module.exports = passwordUpdate;