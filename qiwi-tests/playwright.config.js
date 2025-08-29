// playwright.config.js

module.exports = {
  timeout: 30000,  
  use: {
    // базовый URL сервиса Qiwi Payout API
    baseURL: "https://api.qiwi.com/partner/payout/v1",

    // заголовки, которые будут автоматически подставляться во все запросы
    extraHTTPHeaders: {
      "Accept": "application/json",
      "Authorization": `Bearer ${process.env.QIWI_TOKEN || "test_token"}`
    }
  }
};
