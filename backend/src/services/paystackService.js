import axios from "axios";

const paystack = axios.create({
  baseURL: "https://api.paystack.co",
  headers: {
    Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
    "Content-Type": "application/json"
  }
});

export async function initializePaystackPayment({ email, amount, reference, callbackUrl, metadata }) {
  const { data } = await paystack.post("/transaction/initialize", {
    email,
    amount: amount * 100,
    reference,
    callback_url: callbackUrl,
    metadata
  });
  return data.data;
}
