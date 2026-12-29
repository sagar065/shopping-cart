const clientUrl = require("../../utils/clientUrl")

const passwordReset = (firstName, lastName, url) => {
	return `<!DOCTYPE html>
	<html>
	<head>
		<meta charset="UTF-8">
		<title>Password Reset Request</title>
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
			
			.cta {
				display: inline-block;
				padding: 12px 24px;
				background-color: #FFD60A;
				color: #000814;
				text-decoration: none;
				border-radius: 8px;
				font-weight: bold;
				margin-top: 20px;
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
			<div class="message">Password Reset Request</div>
			<div class="body">
				<p class="highlight">Hey ${firstName} ${lastName},</p>
				<p>We received a request to reset your password for your Ecommerce account.</p>
				<p>Please click the button below to set a new password. This link is valid for 15 miniute.</p>
				<a href="${url}" class="cta">Reset Password</a>
			</div>
			<div class="support">If you did not request this, please ignore this email.</div>
		</div>
	</body>
	</html>`;
};

module.exports = passwordReset;