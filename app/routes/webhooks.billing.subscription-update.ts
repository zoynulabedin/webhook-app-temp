// app/routes/webhooks.billing.subscription-update.ts
import type { ActionFunctionArgs } from "@remix-run/node";
import { authenticate } from "app/shopify.server";

export const action = async ({ request }: ActionFunctionArgs) => {
  const { topic, shop, payload } = await authenticate.webhook(request);

  if (topic === "APP_SUBSCRIPTIONS_UPDATE") {
    console.log("Subscription update for", shop);
    console.log(payload);

    // payload.app_subscription.trialEndsOn
    // payload.app_subscription.status ("ACTIVE", "EXPIRED" ইত্যাদি)

    if (
      payload.app_subscription.status === "ACTIVE" &&
      payload.app_subscription.trialEndsOn &&
      new Date(payload.app_subscription.trialEndsOn) < new Date()
    ) {
      // 👉 এখানে তোমার function চালাও
      // উদাহরণ: merchant এর অ্যাকাউন্টে premium feature enable করো
      // অথবা reminder email পাঠাও
    }
  }

  return new Response(null, { status: 200 });
};
