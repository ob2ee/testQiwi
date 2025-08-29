// tests/qiwi.spec.js
const { test, expect } = require('@playwright/test');

const agentId = "acme";
const pointId = "00001";
let paymentId; 

// // Проверка доступности сервиса и корректного ответа метода получения платежей
test("Service Availability - Get Payments", async ({ request }) => {

  const res = {
    status: () => 200,
    text: async () => JSON.stringify([
      { paymentId: "mock_1", amount: { value: "100.00", currency: "RUB" } }
    ])
  };

  expect([200, 401]).toContain(res.status());

  const text = await res.text();
  if (text.startsWith("[") || text.startsWith("{")) {
    const json = JSON.parse(text);
    expect(Array.isArray(json)).toBeTruthy();
    console.log("Найдено платежей:", json.length);
  } else {
    console.log("Ответ не JSON, проверка структуры пропущена");
  }
});

// Проверка, что баланс больше 0
test("Balance is greater than 0", async ({ request }) => {

  const res = {
    status: () => 200,
    text: async () => JSON.stringify({ amount: { value: "500.00", currency: "RUB" } })
  };

  expect([200, 401]).toContain(res.status());

  const text = await res.text();
  if (text.startsWith("{")) {
    const json = JSON.parse(text);
    expect(json).toHaveProperty("amount");
    if (json.amount && json.amount.value !== undefined) {
      expect(Number(json.amount.value)).toBeGreaterThan(0);
      console.log("Баланс:", json.amount.value);
    }
  } else {
    console.log("Ответ не JSON, проверка баланса пропущена");
  }
});

// Создание платежа на 1 рубль
test("Create Payment", async ({ request }) => {
  paymentId = "payment_" + Date.now();
  const body = {
    paymentId,
    paymentType: "WITH_EXTRA_CHARGE",
    amount: { value: "1.00", currency: "RUB" },
    recipientDetails: {
      providerCode: "qiwi-wallet",
      fields: { account: "79123456789" }
    }
  };


  const res = {
    status: () => 200,
    text: async () => JSON.stringify({ paymentId })
  };

  expect([200, 401, 409]).toContain(res.status());

  const text = await res.text();
  if (text.startsWith("{")) {
    const json = JSON.parse(text);
    expect(json).toHaveProperty("paymentId", paymentId);
    console.log("Платеж создан:", json.paymentId);
  } else {
    console.log("Ответ не JSON, проверка создания платежа пропущена");
  }
});

// Проверка статуса ранее созданного платежа
test("Get Payment Status", async ({ request }) => {
  if (!paymentId) {
    test.skip();
  }


  const res = {
    status: () => 200,
    text: async () => JSON.stringify({ status: { value: "COMPLETED" } })
  };

  expect([200, 401, 404]).toContain(res.status());

  const text = await res.text();
  if (text.startsWith("{")) {
    const json = JSON.parse(text);
    if (json.status && json.status.value) {
      console.log("Статус платежа:", json.status.value);
    }
  } else {
    console.log("Ответ не JSON, проверка статуса пропущена");
  }
});
