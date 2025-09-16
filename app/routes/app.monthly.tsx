import { redirect, type LoaderFunctionArgs } from "@remix-run/node";
import { authenticate, MONTHLY_PLAN } from "../shopify.server";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { billing, session } = await authenticate.admin(request);
  let { shop } = session;
  let myShop = shop.replace(".myshopify.com", "");
  const billingCheck = await billing.require({
    plans: [MONTHLY_PLAN] as any,
    onFailure: async () =>
      billing.request({
        plan: MONTHLY_PLAN,
        isTest: true,
        returnUrl: `https://admin.shopify.com/store/${myShop}/apps/webhook-use-app/app/billing`,
      } as any),
  });

  const subscription = billingCheck.appSubscriptions[0];

  if (!subscription) {
    return redirect("/app/monthly");
  }
  // Add the following line to redirect to the annual plan page
  return redirect("/app/billing");
};
