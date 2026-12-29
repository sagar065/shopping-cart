const clientUrl = require("../../utils/clientUrl")

const isSuspendedEmail = (firstName, lastName) => {
  return `<!DOCTYPE html>
    <html>
    
    <head>
        <meta charset="UTF-8">
        <title>Account Suspended</title>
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
            <div class="message">Account Suspended</div>
            <div class="body">
                <p class='highlight'>Hello, ${firstName} ${lastName}<span><br></br><br></br> Your account has been suspended by the administrator due to policy violation or security reasons. If you think this is a mistake, please contact support</span></p>
                <a class="button" href="mailto:sagarbhandari243@gmail.com">
                    Help!
                </a>
            </div>
            <div class="support">If you have any questions or need assistance, please feel free to reach out to us at <a
                    href="mailto:sagarbhandari243@gmail.com">sagarbhandari243@gmail.com</a>. We are here to help!</div>
        </div>
    </body>
    
    </html>`
}


// **********************************
// Template for accout activation
// **********************************

const isActivationEmail = (firstName, lastName) => {
  return `<!DOCTYPE html>
    <html>
    
    <head>
        <meta charset="UTF-8">
        <title>Account Reactivated Notice</title>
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
           <a href="https://shooping-cart-cjsb.vercel.app"><img class="logo"
					src="https://www.graphicsfuel.com/wp-content/uploads/2012/01/shopping-cart-icon-515.png" alt="shopping Logo"></a>
            <div class="message">Account Reactivated Notice</div>
            <div class="body">
                <p class='highlight'>Hello, ${firstName} ${lastName}<span><br></br><br></br> Good news! Your account has been reactivated. You can now log in and use our services.</span></p>
                <a href="https://shooping-cart-cjsb.vercel.app" class="button">Start Shooping</a>
            </div>
            <div class="support">If you have any questions or need assistance, please feel free to reach out to us at <a
                    href="mailto:sagarbhandari243@gmail.com">sagarbhandari243@gmail.com</a>. We are here to help!</div>
        </div>
    </body>
    
    </html>`
}

module.exports = {
    isSuspendedEmail,
    isActivationEmail
}


