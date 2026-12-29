const clientUrl = require("../../utils/clientUrl")

const accountClosureEmail = (firstName, lastName) => {
  return `<!DOCTYPE html>
    <html>
    
    <head>
        <meta charset="UTF-8">
        <title>Account Closure</title>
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
            <div class="message">Account Closure</div>
            <div class="body">
                <p class='highlight'>Hello, ${firstName} ${lastName}<span><br></br><br></br> This is to inform you that your account has been closed successfully.Your account data and history have been safely archived. if you ever wish to return and shop with us again,simply attempt to log in with your credentials,and you can reactivate your account anytime!.</span></p>
                <p>If you did not request to close your account, please contact us</p>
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

module.exports = accountClosureEmail