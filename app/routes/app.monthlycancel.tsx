import { redirect, type LoaderFunctionArgs } from "@remix-run/node";
import { authenticate, MONTHLY_PLAN } from "../shopify.server";
// import { UpdateStatus } from "~/utils/preload.server";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { billing } = await authenticate.admin(request);
  const billingCheck = await billing.require({
    plans: [MONTHLY_PLAN] as any,
    onFailure: async () => billing.request({ plan: MONTHLY_PLAN } as any),
  });

  const subscription = billingCheck.appSubscriptions[0];
  const cancelledSubscription = await billing.cancel({
    subscriptionId: subscription?.id,
    isTest: true,
    prorate: true,
  });

  if (cancelledSubscription) {
    // await UpdateStatus("deactive", session.shop);
    return redirect("/app/billing");
  }
};
