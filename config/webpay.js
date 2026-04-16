const { WebpayPlus, Options } = require('transbank-sdk');
require('dotenv').config(); 

const webpayOptions = new Options(
    process.env.WEBPAY_COMMERCE_CODE, 
    process.env.WEBPAY_API_KEY,       
    process.env.WEBPAY_ENVIRONMENT === 'production' 
        ? 'https://webpay3g.transbank.cl' 
        : process.env.WEBPAY_API_URL  
);

module.exports = {
    WebpayTransaction: new WebpayPlus.Transaction(webpayOptions),
};
