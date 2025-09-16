import {
  BlockStack,
  Box,
  Button,
  CalloutCard,
  Divider,
  Icon,
  Page,
  Text,
  Card,
} from "@shopify/polaris";

import { json, type LoaderFunctionArgs } from "@remix-run/node";
import { useLoaderData } from "@remix-run/react";
import {
  ANNUAL_PLAN,
  authenticate,
  LIFE_TIME_PLAN,
  MONTHLY_PLAN,
} from "../shopify.server";
import { CheckCircleIcon } from "@shopify/polaris-icons";
import { Suspense } from "react";
import { useTranslation } from "react-i18next";

interface ThemeEdge {
  node: {
    id: string;
    name: string;
    role: string;
  };
}

interface LoaderData {
  billing: any;
  plan: any;
  data: any;
  mainThemeId: string | null;
  shop: string;
  requestCount: number;
}

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { billing, admin, session } = await authenticate.admin(request);
  const requestCount = 0;

  // Fix the Theme.all API call by using GraphQL instead of REST API
  const themeResponse = await admin.graphql(
    `#graphql
      query {
        themes(first: 250) {
          edges {
            node {
              id
              name
              role
            }
          }
        }
      }`,
  );

  const themeData = await themeResponse.json();
  const shop = session?.shop.split(".")[0];

  let mainThemeId = null;
  // Iterate through themeData using GraphQL structure
  themeData?.data?.themes?.edges.forEach((edge: ThemeEdge) => {
    // Check if the role is "main"
    if (edge.node.role === "main") {
      // Store the id if the role is "main"
      mainThemeId = edge.node.id;
    }
  });

  try {
    const billingCheck = await billing.require({
      plans: [MONTHLY_PLAN, ANNUAL_PLAN, LIFE_TIME_PLAN] as any,
      isTest: true,
      onFailure: () => {
        throw new Error("No active plan");
      },
    });

    const response = await admin.graphql(
      `#graphql
        query {
      currentAppInstallation {
        id
        activeSubscriptions {
          id
          trialDays
          currentPeriodEnd
          createdAt
        }
      }
    }`,
    );
    const data = await response.json();

    const subscription = billingCheck.appSubscriptions[0];

    return json({
      billing,
      plan: subscription,
      data,
      mainThemeId,
      shop,
      requestCount,
    });
  } catch (error: any) {
    if (error?.message === "No active plan") {
      return json({
        billing,
        plan: { name: "no" },
        mainThemeId,
        shop,
        requestCount,
      });
    }
    throw error;
  }
};

export default function PricingPage() {
  const { plan } = useLoaderData<LoaderData>();
  const { t } = useTranslation();
  console.log("===plan====", plan);

  const cancelUrl = plan
    ? plan.name === "Monthly subscription"
      ? "/app/monthlycancel"
      : plan.name === "Annual subscription"
        ? "/app/annualcancel"
        : "/app/monthly"
    : "undefined";

  return (
    <Page
      backAction={{ content: t("billing.backToPlans"), url: "/app" }}
      title={t("billing.plansTitle")}
    >
      <CalloutCard
        title={t("billing.changePlan")}
        illustration="https://cdn.shopify.com/s/files/1/0583/6465/7734/files/tag.png?v=1705280535"
        primaryAction={{
          content:
            plan.name === "no" ? t("billing.upgrade") : t("billing.cancelPlan"),
          url: cancelUrl,
        }}
      >
        {plan.name === "Monthly subscription" ? (
          <>
            <p>{t("billing.currentlyOnMonthly")}</p>
          </>
        ) : null}

        {plan.name === "no" ? (
          <>
            <p>{t("billing.currentlyOnBasic")}</p>
          </>
        ) : null}
      </CalloutCard>
      <div style={{ margin: "0.5rem 0" }}>
        <Divider />
      </div>
      <div style={{ display: "flex", flexDirection: "row", gap: "20px" }}>
        <Card>
          <div
            style={{
              backgroundColor:
                plan.status === "ACTIVE" && plan.name === "Monthly subscription"
                  ? "hsla(120,60%,70%,0.3)"
                  : undefined,

              height: "100%",
            }}
          >
            <Box padding="400">
              <Text
                as="h3"
                variant="headingLg"
                alignment="center"
                fontWeight="bold"
              >
                {t("billing.monthly")}
              </Text>

              <Text as="p" variant="bodyMd">
                <br />
                <Text
                  as="p"
                  variant="headingMd"
                  alignment="center"
                  fontWeight="bold"
                >
                  $9.99/{t("billing.monthly")}
                </Text>
              </Text>

              <div style={{ margin: "0.5rem 0" }}>
                <Divider />
              </div>

              <BlockStack gap="100">
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                  }}
                >
                  <div style={{ width: "50px" }}>
                    {" "}
                    <Icon source={CheckCircleIcon} tone="success" />
                  </div>
                  <Box>
                    <Text variant="headingSm" as="h3">
                      {t("billing.features.bundle.title")}
                    </Text>
                    <Text variant="bodyMd" as="p" tone="subdued">
                      {t("billing.features.bundle.subtext")}
                    </Text>
                  </Box>
                </div>
                <Divider />
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                  }}
                >
                  <div style={{ width: "50px" }}>
                    {" "}
                    <Icon source={CheckCircleIcon} tone="success" />
                  </div>
                  <Box>
                    <Text variant="headingSm" as="h3">
                      {t("billing.features.Upsell.title")}
                    </Text>
                    <Text variant="bodyMd" as="p" tone="subdued">
                      {t("billing.features.Upsell.subtext")}
                    </Text>
                  </Box>
                </div>
                <Divider />
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                  }}
                >
                  <div style={{ width: "50px" }}>
                    {" "}
                    <Icon source={CheckCircleIcon} tone="success" />
                  </div>
                  <Box>
                    <Text variant="headingSm" as="h3">
                      {t("billing.features.Gift.title")}
                    </Text>
                    <Text variant="bodyMd" as="p" tone="subdued">
                      {t("billing.features.Gift.subtext")}
                    </Text>
                  </Box>
                </div>

                <Divider />
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                  }}
                >
                  <div style={{ width: "50px" }}>
                    {" "}
                    <Icon source={CheckCircleIcon} tone="success" />
                  </div>
                  <Box>
                    <Text variant="headingSm" as="h3">
                      {t("billing.features.discounts.title")}
                    </Text>
                    <Text variant="bodyMd" as="p" tone="subdued">
                      {t("billing.features.Upsell.subtext")}
                    </Text>
                  </Box>
                </div>

                <Divider />
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                  }}
                >
                  <div style={{ width: "50px" }}>
                    {" "}
                    <Icon source={CheckCircleIcon} tone="success" />
                  </div>
                  <Box>
                    <Text variant="headingSm" as="h3">
                      {t("billing.features.Banner.title")}
                    </Text>
                    <Text variant="bodyMd" as="p" tone="subdued">
                      {t("billing.features.Banner.subtext")}
                    </Text>
                  </Box>
                </div>
                <Divider />
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                  }}
                >
                  <div style={{ width: "50px" }}>
                    {" "}
                    <Icon source={CheckCircleIcon} tone="success" />
                  </div>
                  <Box>
                    <Text variant="headingSm" as="h3">
                      {t("billing.features.Section.title")}
                    </Text>
                    <Text variant="bodyMd" as="p" tone="subdued">
                      {t("billing.features.Section.subtext")}
                    </Text>
                  </Box>
                </div>
                <Divider />
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                  }}
                >
                  <div style={{ width: "50px" }}>
                    {" "}
                    <Icon source={CheckCircleIcon} tone="success" />
                  </div>
                  <Box>
                    <Text variant="headingSm" as="h3">
                      {t("billing.features.priority.title")}
                    </Text>
                    <Text variant="bodyMd" as="p" tone="subdued">
                      {t("billing.features.priority.subtext")}
                    </Text>
                  </Box>
                </div>
              </BlockStack>

              <div style={{ marginTop: "50px" }}>
                <Divider />
              </div>

              <Button
                variant="primary"
                fullWidth
                size="large"
                url="/app/monthly"
              >
                {plan.name === "Monthly subscription" &&
                plan.status === "ACTIVE"
                  ? t("billing.cancelPlan")
                  : t("billing.upgrade")}
              </Button>
            </Box>
          </div>
        </Card>
        <Card>
          <div
            style={{
              backgroundColor:
                plan.status === "ACTIVE" && plan.name === "Annual subscription"
                  ? "hsla(120,60%,70%,0.3)"
                  : undefined,

              height: "100%",
            }}
          >
            {" "}
            <span
              style={{
                backgroundColor: "green",
                position: "absolute",
                color: "white",
                top: "10px",
                right: "10px",
                padding: "5px 10px",
                borderRadius: "5px",
              }}
            >
              17% save
            </span>
            <Box padding="400">
              <Text
                as="h3"
                variant="headingLg"
                alignment="center"
                fontWeight="bold"
              >
                {t("billing.yearly")}
              </Text>

              <Text as="p" variant="bodyMd">
                <br />
                <Text
                  as="p"
                  variant="headingMd"
                  alignment="center"
                  fontWeight="bold"
                >
                  $99.99/{t("billing.yearly")}
                </Text>
              </Text>

              <div style={{ margin: "0.5rem 0" }}>
                <Divider />
              </div>

              <BlockStack gap="100">
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                  }}
                >
                  <div style={{ width: "50px" }}>
                    {" "}
                    <Icon source={CheckCircleIcon} tone="success" />
                  </div>
                  <Box>
                    <Text variant="headingSm" as="h3">
                      {t("billing.yearlyfeatures.bundle.title")}
                    </Text>
                    <Text variant="bodyMd" as="p" tone="subdued">
                      {t("billing.yearlyfeatures.bundle.subtext")}
                    </Text>
                  </Box>
                </div>

                <Divider />
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                  }}
                >
                  <div style={{ width: "50px" }}>
                    {" "}
                    <Icon source={CheckCircleIcon} tone="success" />
                  </div>
                  <Box>
                    <Text variant="headingSm" as="h3">
                      {t("billing.features.Upsell.title")}
                    </Text>
                    <Text variant="bodyMd" as="p" tone="subdued">
                      {t("billing.yearlyfeatures.Upsell.subtext")}
                    </Text>
                  </Box>
                </div>
                <Divider />
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                  }}
                >
                  <div style={{ width: "50px" }}>
                    {" "}
                    <Icon source={CheckCircleIcon} tone="success" />
                  </div>
                  <Box>
                    <Text variant="headingSm" as="h3">
                      {t("billing.features.Gift.title")}
                    </Text>
                    <Text variant="bodyMd" as="p" tone="subdued">
                      {t("billing.features.Gift.subtext")}
                    </Text>
                  </Box>
                </div>
                <Divider />
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                  }}
                >
                  <div style={{ width: "50px" }}>
                    {" "}
                    <Icon source={CheckCircleIcon} tone="success" />
                  </div>
                  <Box>
                    <Text variant="headingSm" as="h3">
                      {t("billing.yearlyfeatures.discounts.title")}
                    </Text>
                    <Text variant="bodyMd" as="p" tone="subdued">
                      {t("billing.yearlyfeatures.Upsell.subtext")}
                    </Text>
                  </Box>
                </div>

                <Divider />
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                  }}
                >
                  <div style={{ width: "50px" }}>
                    {" "}
                    <Icon source={CheckCircleIcon} tone="success" />
                  </div>
                  <Box>
                    <Text variant="headingSm" as="h3">
                      {t("billing.yearlyfeatures.Banner.title")}
                    </Text>
                    <Text variant="bodyMd" as="p" tone="subdued">
                      {t("billing.yearlyfeatures.Banner.subtext")}
                    </Text>
                  </Box>
                </div>
                <Divider />
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                  }}
                >
                  <div style={{ width: "50px" }}>
                    {" "}
                    <Icon source={CheckCircleIcon} tone="success" />
                  </div>
                  <Box>
                    <Text variant="headingSm" as="h3">
                      {t("billing.yearlyfeatures.Section.title")}
                    </Text>
                    <Text variant="bodyMd" as="p" tone="subdued">
                      {t("billing.yearlyfeatures.Section.subtext")}
                    </Text>
                  </Box>
                </div>
                <Divider />
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                  }}
                >
                  <div style={{ width: "50px" }}>
                    {" "}
                    <Icon source={CheckCircleIcon} tone="success" />
                  </div>
                  <Box>
                    <Text variant="headingSm" as="h3">
                      {t("billing.yearlyfeatures.priority.title")}
                    </Text>
                    <Text variant="bodyMd" as="p" tone="subdued">
                      {t("billing.yearlyfeatures.priority.subtext")}
                    </Text>
                  </Box>
                </div>
              </BlockStack>

              <div style={{ marginTop: "50px" }}>
                <Divider />
              </div>

              <Button
                variant="primary"
                fullWidth
                size="large"
                url="/app/annual"
              >
                {plan.name === "Annual subscription" && plan.status === "ACTIVE"
                  ? t("billing.cancelPlan")
                  : t("billing.upgrade")}
              </Button>
            </Box>
          </div>
        </Card>
      </div>
    </Page>
  );
}
