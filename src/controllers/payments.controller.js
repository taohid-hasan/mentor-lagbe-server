import Stripe from "stripe";
import { getPaymentsCollection, getUsersCollection } from "../config/db.js";
import { env } from "../config/env.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ensureIndexes } from "../utils/ensureIndexes.js";

const PLAN_PRICING = {
  tutor: { amountCents: 1500, planName: "Pro Tutor" },
  student: { amountCents: 1000, planName: "Pro Student" },
};

let stripeInstance = null;
let cachedStripeKey = "";

const getStripeClient = (req) => {
  if (req.app?.locals?.stripe) {
    return req.app.locals.stripe;
  }
  const secretKey = (process.env.STRIPE_SECRET_KEY || "").trim();
  if (!secretKey) {
    throw new Error("STRIPE_SECRET_KEY is not configured");
  }
  if (!stripeInstance || cachedStripeKey !== secretKey) {
    stripeInstance = new Stripe(secretKey);
    cachedStripeKey = secretKey;
  }
  return stripeInstance;
};

const formatPayment = (doc) => ({
  ...doc,
  id: doc._id.toString(),
  _id: doc._id.toString(),
});

export const fulfillCheckoutSession = async (session) => {
  if (!session || session.payment_status !== "paid") {
    return { paid: false };
  }

  await ensureIndexes();
  const [paymentsCollection, usersCollection] = await Promise.all([
    getPaymentsCollection(),
    getUsersCollection(),
  ]);

  const stripeSessionId = session.id;
  const userEmail =
    session.metadata?.email ||
    session.customer_details?.email ||
    session.customer_email ||
    "";

  if (!userEmail) {
    throw new Error("Stripe session missing user email");
  }

  const dbUser = await usersCollection.findOne(
    { email: userEmail },
    { projection: { name: 1, role: 1 } },
  );

  const userRole = session.metadata?.role || dbUser?.role || "student";
  const userName =
    session.metadata?.name ||
    dbUser?.name ||
    session.customer_details?.name ||
    "";
  const pricing = PLAN_PRICING[userRole] || PLAN_PRICING.student;
  const planName = session.metadata?.planName || pricing.planName;
  const amountCents =
    typeof session.amount_total === "number"
      ? session.amount_total
      : pricing.amountCents;
  const transactionId =
    typeof session.payment_intent === "string"
      ? session.payment_intent
      : session.payment_intent?.id || "";

  const paymentDoc = {
    userEmail,
    userName,
    userRole,
    planName,
    amount: amountCents / 100,
    currency: (session.currency || "usd").toLowerCase(),
    transactionId,
    stripeSessionId,
    paymentStatus: "paid",
    paidAt: new Date(),
  };

  let alreadyProcessed = false;
  let storedPayment;

  try {
    const upsertResult = await paymentsCollection.updateOne(
      { stripeSessionId },
      { $setOnInsert: paymentDoc },
      { upsert: true },
    );
    alreadyProcessed = upsertResult.upsertedCount === 0;
  } catch (err) {
    if (err?.code !== 11000) {
      throw err;
    }
    alreadyProcessed = true;
  }

  storedPayment = await paymentsCollection.findOne({ stripeSessionId });

  await usersCollection.updateOne(
    { email: userEmail },
    { $set: { plan: "pro", updatedAt: new Date() } },
  );

  return {
    paid: true,
    alreadyProcessed,
    payment: storedPayment,
  };
};

export const createCheckoutSession = asyncHandler(async (req, res) => {
  if (req.user.plan === "pro") {
    return res.status(400).json({ message: "User is already on the Pro plan" });
  }

  const pricing = PLAN_PRICING[req.user.role];
  if (!pricing) {
    return res.status(403).json({ message: "Only students and tutors can upgrade to Pro" });
  }

  const stripe = getStripeClient(req);
  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    customer_email: req.user.email,
    line_items: [
      {
        price_data: {
          currency: "usd",
          unit_amount: pricing.amountCents,
          product_data: {
            name: pricing.planName,
          },
        },
        quantity: 1,
      },
    ],
    metadata: {
      email: req.user.email,
      role: req.user.role,
      name: req.user.name || "",
      planName: pricing.planName,
    },
    success_url: `${env.primaryClientUrl}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${env.primaryClientUrl}/payment/cancel`,
  });

  res.status(200).json({
    url: session.url,
    sessionId: session.id,
  });
});

export const verifyPaymentSession = asyncHandler(async (req, res) => {
  const sessionId = req.body?.sessionId || req.body?.session_id;
  if (typeof sessionId !== "string" || !sessionId.trim()) {
    return res.status(400).json({ message: "sessionId is required" });
  }

  const stripe = getStripeClient(req);
  const session = await stripe.checkout.sessions.retrieve(sessionId.trim());

  const sessionEmail = session.metadata?.email || session.customer_email;
  if (sessionEmail && sessionEmail !== req.user.email) {
    return res.status(403).json({ message: "Forbidden: session does not belong to current user" });
  }

  const result = await fulfillCheckoutSession(session);
  if (!result.paid) {
    return res.status(400).json({ message: "Payment has not been completed" });
  }

  res.status(200).json({
    message: "Payment verified and Pro plan activated",
    plan: "pro",
    alreadyProcessed: result.alreadyProcessed,
    payment: formatPayment(result.payment),
  });
});

export const handleStripeWebhook = asyncHandler(async (req, res) => {
  const signature = req.headers["stripe-signature"];
  if (!signature) {
    return res.status(400).json({ message: "Missing Stripe signature header" });
  }

  const webhookSecret =
    req.app?.locals?.stripeWebhookSecret ||
    (process.env.STRIPE_WEBHOOK_SECRET || "").trim();
  if (!webhookSecret) {
    throw new Error("STRIPE_WEBHOOK_SECRET is not configured");
  }

  const stripe = getStripeClient(req);
  let event;
  try {
    event = stripe.webhooks.constructEvent(req.body, signature, webhookSecret);
  } catch (err) {
    return res.status(400).json({
      message: `Webhook signature verification failed: ${err.message}`,
    });
  }

  if (event.type === "checkout.session.completed") {
    await fulfillCheckoutSession(event.data.object);
  }

  res.status(200).json({ received: true });
});

export const getAdminPayments = asyncHandler(async (_req, res) => {
  await ensureIndexes();
  const paymentsCollection = await getPaymentsCollection();

  const items = await paymentsCollection
    .find({})
    .sort({ paidAt: -1, _id: -1 })
    .toArray();

  res.status(200).json({
    items: items.map(formatPayment),
  });
});
