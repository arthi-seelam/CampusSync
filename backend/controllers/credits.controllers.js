import Stripe from "stripe";
import UserModel from "../models/User.Models.js";
import dotenv from "dotenv";

dotenv.config();

const CREDIT_PACKAGES = {
  49: 5,
  99: 12,
  199: 30,
  499: 90,
  999: 200,
};

const getStripeInstance = () => {
  const apiKey = process.env.STRIPE_SECRET_KEY;
  if (!apiKey) {
    throw new Error("Stripe API key not configured");
  }
  return new Stripe(apiKey);
};

const getClientBaseUrl = () => {
  const urlString = process.env.CLIENT_URL || "http://localhost:5173";
  try {
    const url = new URL(urlString);
    return url.origin;
  } catch {
    return "http://localhost:5173";
  }
};

// Create a credit purchase session
export const createCreditsOrder = async (req, res) => {
  try {
    const userId = req.userId;
    const { amount } = req.body;
    const amountValue = Number(amount);

    if (!Number.isFinite(amountValue) || !CREDIT_PACKAGES[amountValue]) {
      return res.status(400).json({ message: "Invalid credit plan" });
    }

    const credits = CREDIT_PACKAGES[amountValue];
    const clientUrl = getClientBaseUrl();
    const stripe = getStripeInstance();

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card"],
      success_url: `${clientUrl}/payment-success`,
      cancel_url: `${clientUrl}/payment-failed`,
      line_items: [
        {
          price_data: {
            currency: "inr",
            product_data: {
              name: `${credits} Credits`,
            },
            unit_amount: amountValue * 100, // convert to paise
          },
          quantity: 1,
        },
      ],
      metadata: { userId, credits, amount: amountValue },
    });

    return res.json({ url: session.url });
  } catch (error) {
    console.error("Stripe session creation failed:", error.message);
    return res.status(500).json({ message: "Failed to create payment session" });
  }
};

// Handle Stripe webhook for payment confirmation
export const stripeWebhook = async (req, res) => {
  const signature = req.headers["stripe-signature"];
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!webhookSecret) {
    console.error("Webhook secret not configured");
    return res.status(500).send("Configuration error");
  }

  if (!signature) {
    console.error("Missing Stripe signature");
    return res.status(400).send("Invalid signature");
  }

  let event;

  try {
    const stripe = getStripeInstance();
    event = stripe.webhooks.constructEvent(req.body, signature, webhookSecret);
  } catch (error) {
    console.error("Webhook verification failed:", error.message);
    return res.status(400).send("Webhook error");
  }

  // Handle successful payment
  if (event.type === "checkout.session.completed") {
    const session = event.data.object;

    // Only process if payment is confirmed
    if (session.payment_status !== "paid") {
      console.log("Payment not confirmed yet:", session.id);
      return res.status(200).json({ received: true });
    }

    const userId = session.metadata?.userId;
    const creditsToAdd = Number(session.metadata?.credits);

    if (!userId || !creditsToAdd) {
      console.error("Invalid session metadata");
      return res.status(400).json({ message: "Invalid data" });
    }

    try {
      await UserModel.findByIdAndUpdate(
        userId,
        {
          $inc: { credits: creditsToAdd },
          $set: { isCreditAvailable: true },
        },
        { new: true }
      );

      console.log(`Credits added: ${creditsToAdd} for user ${userId}`);
    } catch (error) {
      console.error("Failed to update user credits:", error.message);
      return res.status(500).json({ message: "Failed to process credits" });
    }
  }

  return res.status(200).json({ received: true });
};
