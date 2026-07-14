import { createServerFn } from "@tanstack/react-start";
import { sql } from "~/db";
import { verifyToken } from "~/lib/auth";
import {
  getStripe,
  ensureProductsAndPrices,
  createCheckoutSession,
  getOrCreateCustomer,
  cancelSubscription,
  FREE_PLAN_FEATURES,
  PREMIUM_FEATURES,
} from "~/lib/stripe";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

async function requireAuth(token?: string): Promise<{ userId: string } | Response> {
  if (!token) return new Response(JSON.stringify({ error: "Authentication required" }), { status: 401, headers: { "Content-Type": "application/json" } });
  const payload = verifyToken(token);
  if (!payload) return new Response(JSON.stringify({ error: "Invalid or expired token" }), { status: 401, headers: { "Content-Type": "application/json" } });
  return { userId: payload.sub };
}

// ---------------------------------------------------------------------------
// Get available plans
// ---------------------------------------------------------------------------

export const getPlans = createServerFn({ method: "GET" }).handler(async () => {
  // Return the plan definitions (no DB needed — these are constants)
  return new Response(
    JSON.stringify({
      plans: [
        {
          id: "free",
          name: "Free",
          description: "Basic matching and resources",
          tier: "free",
          price: 0,
          currency: "usd",
          interval: null,
          features: FREE_PLAN_FEATURES,
        },
        {
          id: "premium_monthly",
          name: "Herwell Plus Monthly",
          description: "Full access to premium features",
          tier: "premium",
          price: 1500,
          currency: "usd",
          interval: "month",
          features: PREMIUM_FEATURES,
        },
        {
          id: "premium_annual",
          name: "Herwell Plus Annual",
          description: "All premium features at a 17% discount",
          tier: "premium",
          price: 15000,
          currency: "usd",
          interval: "year",
          features: PREMIUM_FEATURES,
        },
      ],
    }),
    { status: 200, headers: { "Content-Type": "application/json" } },
  );
});

// ---------------------------------------------------------------------------
// Check subscription status (simple check — no Stripe API needed)
// ---------------------------------------------------------------------------

export interface CheckSubscriptionInput {
  token: string;
}

/**
 * Checks whether the authenticated user has an active premium subscription.
 * Returns the subscription status, whether premium is active, and which
 * features the user has access to.
 *
 * This function does NOT require STRIPE_SECRET_KEY — it queries the DB
 * directly, making it safe to call even before Stripe is configured.
 */
export const checkSubscription = createServerFn({ method: "GET" })
  .validator((i: CheckSubscriptionInput) => {
    if (!i.token) throw new Error("Auth required");
    return i;
  })
  .handler(async ({ data }) => {
    const auth = await requireAuth(data.token);
    if (auth instanceof Response) return auth;

    const db = sql();
    const result = await db`
      SELECT us.id, us.status, us.stripe_subscription_id, us.stripe_customer_id,
             us.current_period_start::text, us.current_period_end::text,
             us.cancel_at_period_end, us.trial_end::text,
             sp.name as plan_name, sp.tier, sp.interval, sp.amount_cents,
             sp.features as plan_features
      FROM user_subscriptions us
      LEFT JOIN subscription_plans sp ON us.plan_id = sp.id
      WHERE us.user_id = ${auth.userId}
      ORDER BY us.created_at DESC LIMIT 1
    `;

    const subscription = result[0] || null;
    const isPremium = subscription?.status === "active" || subscription?.status === "trialing";

    return new Response(
      JSON.stringify({
        isPremium,
        status: subscription?.status || "none",
        planName: subscription?.plan_name || "Free",
        features: isPremium ? PREMIUM_FEATURES : FREE_PLAN_FEATURES,
        subscription: subscription
          ? {
              id: subscription.id,
              status: subscription.status,
              currentPeriodStart: subscription.current_period_start,
              currentPeriodEnd: subscription.current_period_end,
              cancelAtPeriodEnd: subscription.cancel_at_period_end,
              trialEnd: subscription.trial_end,
              planName: subscription.plan_name,
              planTier: subscription.tier,
              amountCents: subscription.amount_cents,
              interval: subscription.interval,
            }
          : null,
      }),
      { status: 200, headers: { "Content-Type": "application/json" } },
    );
  });

// ---------------------------------------------------------------------------
// Create checkout session (initiate subscription purchase)
// ---------------------------------------------------------------------------

export interface CreateCheckoutInput {
  token: string;
  priceId: string; // 'premium_monthly' or 'premium_annual'
  successUrl: string;
  cancelUrl: string;
  trialDays?: number;
}

export const createSubscriptionCheckout = createServerFn({ method: "POST" })
  .validator((i: CreateCheckoutInput) => {
    if (!i.token) throw new Error("Auth required");
    if (!i.priceId) throw new Error("Price ID is required");
    if (!i.priceId.match(/^(premium_monthly|premium_annual)$/)) throw new Error("Invalid price ID");
    return i;
  })
  .handler(async ({ data }) => {
    // Check if Stripe is configured
    const stripeKey = process.env.STRIPE_SECRET_KEY;
    if (!stripeKey) {
      return new Response(
        JSON.stringify({
          success: false,
          needsSetup: true,
          message: "Stripe is not yet connected. Please ask the owner to connect Stripe on the Finance tab to enable premium subscriptions.",
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );
    }

    const auth = await requireAuth(data.token);
    if (auth instanceof Response) return auth;

    const db = sql();

    // Get user info
    const userResult = await db`SELECT email FROM users WHERE id = ${auth.userId}`;
    if (userResult.length === 0) {
      return new Response(JSON.stringify({ error: "User not found" }), { status: 404, headers: { "Content-Type": "application/json" } });
    }
    const userEmail = userResult[0].email;

    // Get or create Stripe customer
    const customer = await getOrCreateCustomer({
      email: userEmail,
      userId: auth.userId,
    });

    // Map price ID to Stripe price ID
    const { monthlyPriceId, annualPriceId } = await ensureProductsAndPrices();
    const stripePriceId = data.priceId === "premium_annual" ? annualPriceId : monthlyPriceId;

    // Create checkout session
    const session = await createCheckoutSession({
      priceId: stripePriceId,
      customerId: customer.id,
      userId: auth.userId,
      successUrl: data.successUrl,
      cancelUrl: data.cancelUrl,
      trialDays: data.trialDays || 14, // 14-day free trial
    });

    // Store customer ID on user subscription record
    const existingSub = await db`
      SELECT id FROM user_subscriptions WHERE user_id = ${auth.userId}
    `;
    if (existingSub.length === 0) {
      await db`
        INSERT INTO user_subscriptions (user_id, stripe_customer_id, status)
        VALUES (${auth.userId}, ${customer.id}, 'incomplete')
      `;
    } else {
      await db`
        UPDATE user_subscriptions SET stripe_customer_id = ${customer.id}, updated_at = now()
        WHERE user_id = ${auth.userId}
      `;
    }

    return new Response(
      JSON.stringify({ success: true, url: session.url, sessionId: session.id }),
      { status: 200, headers: { "Content-Type": "application/json" } },
    );
  });

// ---------------------------------------------------------------------------
// Get user's subscription status
// ---------------------------------------------------------------------------

export interface GetSubscriptionInput { token: string; }

export const getUserSubscription = createServerFn({ method: "GET" })
  .validator((i: GetSubscriptionInput) => { if (!i.token) throw new Error("Auth required"); return i; })
  .handler(async ({ data }) => {
    const auth = await requireAuth(data.token);
    if (auth instanceof Response) return auth;

    const db = sql();
    const result = await db`
      SELECT us.id, us.status, us.stripe_subscription_id, us.stripe_customer_id,
             us.current_period_start::text, us.current_period_end::text,
             us.cancel_at_period_end, us.trial_end::text,
             sp.name as plan_name, sp.tier, sp.interval, sp.amount_cents
      FROM user_subscriptions us
      LEFT JOIN subscription_plans sp ON us.plan_id = sp.id
      WHERE us.user_id = ${auth.userId}
      ORDER BY us.created_at DESC LIMIT 1
    `;

    const subscription = result[0] || null;
    const isPremium = subscription?.status === "active" || subscription?.status === "trialing";

    return new Response(
      JSON.stringify({
        subscription,
        isPremium,
        features: isPremium ? PREMIUM_FEATURES : FREE_PLAN_FEATURES,
      }),
      { status: 200, headers: { "Content-Type": "application/json" } },
    );
  });

// ---------------------------------------------------------------------------
// Cancel subscription
// ---------------------------------------------------------------------------

export interface CancelSubscriptionInput { token: string; cancelAtPeriodEnd: boolean; }

export const cancelUserSubscription = createServerFn({ method: "POST" })
  .validator((i: CancelSubscriptionInput) => { if (!i.token) throw new Error("Auth required"); return i; })
  .handler(async ({ data }) => {
    const auth = await requireAuth(data.token);
    if (auth instanceof Response) return auth;

    const db = sql();
    const result = await db`
      SELECT stripe_subscription_id FROM user_subscriptions
      WHERE user_id = ${auth.userId} AND status = 'active'
      ORDER BY created_at DESC LIMIT 1
    `;

    if (result.length === 0 || !result[0].stripe_subscription_id) {
      return new Response(JSON.stringify({ error: "No active subscription found" }), { status: 404, headers: { "Content-Type": "application/json" } });
    }

    const stripeSub = await cancelSubscription({
      subscriptionId: result[0].stripe_subscription_id,
      cancelAtPeriodEnd: data.cancelAtPeriodEnd,
    });

    const subData = stripeSub as any;
    await db`
      UPDATE user_subscriptions
      SET status = ${subData.status === "canceled" ? "canceled" : "active"},
          cancel_at_period_end = ${subData.cancel_at_period_end},
          current_period_end = ${subData.current_period_end ? new Date(subData.current_period_end * 1000).toISOString() : null}::timestamptz,
          updated_at = now()
      WHERE user_id = ${auth.userId} AND stripe_subscription_id = ${result[0].stripe_subscription_id}
    `;

    return new Response(
      JSON.stringify({ success: true, status: stripeSub.status }),
      { status: 200, headers: { "Content-Type": "application/json" } },
    );
  });

// ---------------------------------------------------------------------------
// Stripe webhook handler (for server-side processing)
// ---------------------------------------------------------------------------

export interface WebhookInput {
  payload: string;
  signature: string;
}

export const handleStripeWebhook = createServerFn({ method: "POST" })
  .validator((i: WebhookInput) => {
    if (!i.payload || !i.signature) throw new Error("Payload and signature required");
    return i;
  })
  .handler(async ({ data }) => {
    const { constructWebhookEvent } = await import("~/lib/stripe");
    const db = sql();

    let event;
    try {
      event = constructWebhookEvent(data.payload, data.signature);
    } catch (err) {
      return new Response(
        JSON.stringify({ error: "Invalid webhook signature" }),
        { status: 401, headers: { "Content-Type": "application/json" } },
      );
    }

    // Log event
    await db`
      INSERT INTO subscription_events (stripe_event_id, event_type, subscription_id, customer_id, data_json)
      VALUES (${event.id}, ${event.type}, ${(event.data.object as any)?.subscription || null}, ${(event.data.object as any)?.customer || null}, ${JSON.stringify(event.data.object)})
      ON CONFLICT (stripe_event_id) DO NOTHING
    `;

    // Handle specific events
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as any;
        const userId = session.metadata?.userId;
        const subscriptionId = session.subscription;
        const customerId = session.customer;

        if (userId && subscriptionId) {
          // Get subscription details from Stripe
          const stripe = getStripe();
          const stripeSub = await stripe.subscriptions.retrieve(subscriptionId) as any;

          await db`
            UPDATE user_subscriptions
            SET stripe_subscription_id = ${subscriptionId},
                status = ${stripeSub.status},
                current_period_start = ${stripeSub.current_period_start ? new Date(stripeSub.current_period_start * 1000).toISOString() : null}::timestamptz,
                current_period_end = ${stripeSub.current_period_end ? new Date(stripeSub.current_period_end * 1000).toISOString() : null}::timestamptz,
                trial_end = ${stripeSub.trial_end ? new Date(stripeSub.trial_end * 1000).toISOString() : null}::timestamptz,
                updated_at = now()
            WHERE user_id = ${userId} AND stripe_customer_id = ${customerId}
          `;
        }
        break;
      }

      case "invoice.paid":
      case "invoice.payment_succeeded": {
        const invoice = event.data.object as any;
        const subId = invoice.subscription;

        if (subId) {
          const stripe = getStripe();
          const stripeSub = await stripe.subscriptions.retrieve(subId) as any;

          await db`
            UPDATE user_subscriptions
            SET status = ${stripeSub.status},
                current_period_start = ${stripeSub.current_period_start ? new Date(stripeSub.current_period_start * 1000).toISOString() : null}::timestamptz,
                current_period_end = ${stripeSub.current_period_end ? new Date(stripeSub.current_period_end * 1000).toISOString() : null}::timestamptz,
                updated_at = now()
            WHERE stripe_subscription_id = ${subId}
          `;
        }
        break;
      }

      case "customer.subscription.updated":
      case "customer.subscription.deleted": {
        const sub = event.data.object as any;
        await db`
          UPDATE user_subscriptions
          SET status = ${sub.status},
              cancel_at_period_end = ${sub.cancel_at_period_end},
              current_period_end = ${sub.current_period_end ? new Date(sub.current_period_end * 1000).toISOString() : null}::timestamptz,
              updated_at = now()
          WHERE stripe_subscription_id = ${sub.id}
        `;
        break;
      }
    }

    return new Response(
      JSON.stringify({ received: true }),
      { status: 200, headers: { "Content-Type": "application/json" } },
    );
  });

// ---------------------------------------------------------------------------
// Initialize Stripe products (admin function)
// ---------------------------------------------------------------------------

export const initializeStripeProducts = createServerFn({ method: "POST" }).handler(async () => {
  try {
    const { monthlyPriceId, annualPriceId } = await ensureProductsAndPrices();
    const db = sql();

    // Upsert subscription plans in database
    const plans = [
      {
        stripe_price_id: monthlyPriceId,
        stripe_product_id: "prod_placeholder_monthly",
        name: "Herwell Premium Monthly",
        tier: "premium",
        interval: "month",
        amount_cents: 1500,
        features: PREMIUM_FEATURES,
      },
      {
        stripe_price_id: annualPriceId,
        stripe_product_id: "prod_placeholder_annual",
        name: "Herwell Premium Annual",
        tier: "premium",
        interval: "year",
        amount_cents: 15000,
        features: PREMIUM_FEATURES,
      },
    ];

    // Get actual product IDs from Stripe
    const stripe = getStripe();
    const monthlyPrice = await stripe.prices.retrieve(monthlyPriceId);
    const annualPrice = await stripe.prices.retrieve(annualPriceId);

    plans[0].stripe_product_id = monthlyPrice.product as string;
    plans[1].stripe_product_id = annualPrice.product as string;

    for (const plan of plans) {
      await db.query(
        `INSERT INTO subscription_plans (stripe_price_id, stripe_product_id, name, tier, interval, amount_cents, features)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         ON CONFLICT (stripe_price_id)
         DO UPDATE SET name = $3, amount_cents = $6, features = $7, updated_at = now()`,
        [plan.stripe_price_id, plan.stripe_product_id, plan.name, plan.tier, plan.interval, plan.amount_cents, JSON.stringify(plan.features)],
      );
    }

    return new Response(
      JSON.stringify({ success: true, monthlyPriceId, annualPriceId }),
      { status: 200, headers: { "Content-Type": "application/json" } },
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return new Response(
      JSON.stringify({ success: false, error: message }),
      { status: 500, headers: { "Content-Type": "application/json" } },
    );
  }
});