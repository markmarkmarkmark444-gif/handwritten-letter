#!/usr/bin/env node

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { ApiClient } from "./api-client.js";

const BASE_URL = process.env.INKSENT_API_URL || "http://localhost:3000";
const client = new ApiClient(BASE_URL);

function formatResult(result: { ok: boolean; status: number; data: unknown }) {
  const text = JSON.stringify(result.data, null, 2);
  if (!result.ok) {
    const errorData = result.data as Record<string, unknown> | null;
    const errorMsg = errorData?.error || errorData?.message || "Request failed";
    let hint = "";
    if (result.status === 401) {
      hint = "\n\nHint: You need to authenticate first. Use inksent_login with valid credentials.";
    } else if (result.status === 402) {
      hint = "\n\nHint: Payment required. Check your subscription status with inksent_get_subscription or view tiers with inksent_get_subscription_tiers.";
    } else if (result.status === 404) {
      hint = "\n\nHint: Resource not found. Verify the ID is correct — use inksent_list_orders to see available orders.";
    }
    return {
      content: [{ type: "text" as const, text: `Error ${result.status}: ${errorMsg}${hint}` }],
      isError: true,
    };
  }
  return {
    content: [{ type: "text" as const, text }],
    isError: false,
  };
}

const server = new McpServer({
  name: "inksent",
  version: "1.0.0",
});

// --- Auth Tools ---

server.registerTool(
  "inksent_login",
  {
    title: "Login",
    description: "Log in to InkSent and store the auth token for subsequent requests. Must be called before using tools that require authentication (orders, subscriptions, profile).",
    inputSchema: {
      email: z.string().email().describe("User's email address"),
      password: z.string().min(1).describe("User's password"),
    },
    annotations: {
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
  },
  async ({ email, password }) => {
    const result = await client.login(email, password);
    if (result.ok && typeof result.data === "object" && result.data !== null) {
      const token = (result.data as Record<string, unknown>).token as string;
      if (token) client.setToken(token);
    }
    return formatResult(result);
  }
);

server.registerTool(
  "inksent_signup",
  {
    title: "Sign Up",
    description: "Create a new InkSent account. Automatically logs in on success. Choose 'premium' for business letter sending or 'inmate' for inmate correspondence.",
    inputSchema: {
      email: z.string().email().describe("Email address for the new account"),
      password: z.string().min(8).describe("Password (minimum 8 characters)"),
      fullName: z.string().min(1).describe("User's full name"),
      serviceType: z.enum(["premium", "inmate"]).describe("'premium' for business letters, 'inmate' for inmate correspondence"),
      companyName: z.string().optional().describe("Company name (optional, for premium/business users)"),
    },
    annotations: {
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: false,
      openWorldHint: false,
    },
  },
  async ({ email, password, fullName, serviceType, companyName }) => {
    const result = await client.signup(email, password, fullName, serviceType, companyName);
    if (result.ok && typeof result.data === "object" && result.data !== null) {
      const token = (result.data as Record<string, unknown>).token as string;
      if (token) client.setToken(token);
    }
    return formatResult(result);
  }
);

server.registerTool(
  "inksent_get_profile",
  {
    title: "Get Profile",
    description: "Get the currently authenticated user's profile including name, email, service type, and role. Requires login.",
    inputSchema: {},
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
  },
  async () => formatResult(await client.getProfile())
);

// --- Letter Tools ---

server.registerTool(
  "inksent_list_styles",
  {
    title: "List Letter Styles",
    description: "List all available handwriting styles (e.g. casual, formal, playful). Use this to show users their options before composing a letter.",
    inputSchema: {},
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
  },
  async () => formatResult(await client.getStyles())
);

server.registerTool(
  "inksent_compose_letter",
  {
    title: "Compose Letter",
    description: "Generate handwritten letter data from text without placing an order. Use this to preview how a letter will look in a chosen handwriting style before committing to an order.",
    inputSchema: {
      text: z.string().max(5000).describe("The letter body text (max 5000 characters)"),
      style: z.enum(["casual", "formal", "playful"]).default("casual").describe("Handwriting style"),
      recipientName: z.string().max(200).optional().describe("Name of the letter recipient"),
      senderName: z.string().max(200).optional().describe("Name of the sender"),
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
  },
  async ({ text, style, recipientName, senderName }) =>
    formatResult(await client.generateLetter(text, style, recipientName, senderName))
);

// --- Order Tools ---

server.registerTool(
  "inksent_create_order",
  {
    title: "Create Order",
    description: "Create an order to print and mail a handwritten letter. This triggers real printing and mailing. Uses subscription credits if available, otherwise charges pay-as-you-go. Requires login.",
    inputSchema: {
      recipientName: z.string().min(1).describe("Full name of the letter recipient"),
      letterText: z.string().min(1).max(5000).describe("The letter body text to be handwritten"),
      letterStyle: z.enum(["casual", "formal", "playful"]).default("casual").describe("Handwriting style for the letter"),
      recipientAddress: z.string().optional().describe("Mailing address for the recipient"),
    },
    annotations: {
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: false,
      openWorldHint: true,
    },
  },
  async ({ recipientName, letterText, letterStyle, recipientAddress }) =>
    formatResult(await client.createOrder(recipientName, letterText, letterStyle, recipientAddress))
);

server.registerTool(
  "inksent_list_orders",
  {
    title: "List Orders",
    description: "List the authenticated user's letter orders with pagination. Returns order ID, status, recipient, style, and timestamps. Requires login.",
    inputSchema: {
      limit: z.number().min(1).max(100).default(20).describe("Number of orders to return (1-100, default 20)"),
      offset: z.number().min(0).default(0).describe("Number of orders to skip for pagination"),
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
  },
  async ({ limit, offset }) => formatResult(await client.listOrders(limit, offset))
);

server.registerTool(
  "inksent_get_order",
  {
    title: "Get Order",
    description: "Get full details of a specific order by its ID, including status, tracking number, letter content, and timestamps. Requires login.",
    inputSchema: {
      orderId: z.string().min(1).describe("The order ID to look up"),
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
  },
  async ({ orderId }) => formatResult(await client.getOrder(orderId))
);

// --- Subscription Tools ---

server.registerTool(
  "inksent_get_subscription_tiers",
  {
    title: "Get Subscription Tiers",
    description: "Get available subscription tiers and pricing. Premium tiers: Starter ($99/mo, 50 letters), Growth ($249/mo, 200 letters), Pro ($499/mo, 500 letters). Inmate tiers: Basic ($20/mo, 6 letters), Standard ($40/mo, 15 letters). No login required.",
    inputSchema: {
      service: z.enum(["premium", "inmate"]).default("premium").describe("'premium' for business letter tiers, 'inmate' for inmate correspondence tiers"),
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
  },
  async ({ service }) => formatResult(await client.getSubscriptionTiers(service))
);

server.registerTool(
  "inksent_get_subscription",
  {
    title: "Get Current Subscription",
    description: "Get the authenticated user's active subscription details including tier, remaining letters, and renewal date. Requires login.",
    inputSchema: {},
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
  },
  async () => formatResult(await client.getCurrentSubscription())
);

server.registerTool(
  "inksent_subscribe",
  {
    title: "Subscribe",
    description: "Subscribe to a letter plan tier by tier ID. Creates a Stripe subscription. Use inksent_get_subscription_tiers first to see available tier IDs. Requires login.",
    inputSchema: {
      tierId: z.string().min(1).describe("The subscription tier ID from inksent_get_subscription_tiers"),
    },
    annotations: {
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: false,
      openWorldHint: true,
    },
  },
  async ({ tierId }) => formatResult(await client.subscribe(tierId))
);

server.registerTool(
  "inksent_cancel_subscription",
  {
    title: "Cancel Subscription",
    description: "Cancel the authenticated user's active subscription. This stops future billing but existing credits may remain usable until the period ends. Requires login.",
    inputSchema: {},
    annotations: {
      readOnlyHint: false,
      destructiveHint: true,
      idempotentHint: true,
      openWorldHint: false,
    },
  },
  async () => formatResult(await client.cancelSubscription())
);

// --- Start ---

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
