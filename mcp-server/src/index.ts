#!/usr/bin/env node

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { ApiClient } from "./api-client.js";

const BASE_URL = process.env.INKSENT_API_URL || "http://localhost:3000";
const client = new ApiClient(BASE_URL);

function formatResult(result: { ok: boolean; status: number; data: unknown }) {
  const text = JSON.stringify(result.data, null, 2);
  return {
    content: [{ type: "text" as const, text }],
    isError: !result.ok,
  };
}

const server = new McpServer({
  name: "inksent",
  version: "1.0.0",
});

// --- Auth Tools ---

server.tool(
  "inksent_login",
  "Log in to InkSent and store the auth token for subsequent requests",
  { email: z.string().email(), password: z.string().min(1) },
  async ({ email, password }) => {
    const result = await client.login(email, password);
    if (result.ok && typeof result.data === "object" && result.data !== null) {
      const token = (result.data as Record<string, unknown>).token as string;
      if (token) client.setToken(token);
    }
    return formatResult(result);
  }
);

server.tool(
  "inksent_signup",
  "Create a new InkSent account. serviceType is 'premium' (business letters) or 'inmate' (inmate correspondence)",
  {
    email: z.string().email(),
    password: z.string().min(8, "Password must be at least 8 characters"),
    fullName: z.string().min(1),
    serviceType: z.enum(["premium", "inmate"]),
    companyName: z.string().optional(),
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

server.tool(
  "inksent_get_profile",
  "Get the currently authenticated user's profile",
  {},
  async () => formatResult(await client.getProfile())
);

// --- Letter Tools ---

server.tool(
  "inksent_list_styles",
  "List available handwriting styles for letters",
  {},
  async () => formatResult(await client.getStyles())
);

server.tool(
  "inksent_compose_letter",
  "Generate handwritten letter data from text. Use this to preview a letter before ordering. Returns letter content formatted in the chosen handwriting style.",
  {
    text: z.string().max(5000, "Letter text must be under 5000 characters"),
    style: z.enum(["casual", "formal", "playful"]).default("casual"),
    recipientName: z.string().max(200).optional(),
    senderName: z.string().max(200).optional(),
  },
  async ({ text, style, recipientName, senderName }) =>
    formatResult(await client.generateLetter(text, style, recipientName, senderName))
);

// --- Order Tools ---

server.tool(
  "inksent_create_order",
  "Create an order to print and mail a handwritten letter. Requires authentication. Uses subscription credits if available, otherwise charges pay-as-you-go rate.",
  {
    recipientName: z.string().min(1),
    letterText: z.string().min(1).max(5000),
    letterStyle: z.enum(["casual", "formal", "playful"]).default("casual"),
    recipientAddress: z.string().optional(),
  },
  async ({ recipientName, letterText, letterStyle, recipientAddress }) =>
    formatResult(await client.createOrder(recipientName, letterText, letterStyle, recipientAddress))
);

server.tool(
  "inksent_list_orders",
  "List the authenticated user's letter orders with pagination",
  {
    limit: z.number().min(1).max(100).default(20),
    offset: z.number().min(0).default(0),
  },
  async ({ limit, offset }) => formatResult(await client.listOrders(limit, offset))
);

server.tool(
  "inksent_get_order",
  "Get details of a specific order by ID",
  { orderId: z.string().min(1) },
  async ({ orderId }) => formatResult(await client.getOrder(orderId))
);

// --- Subscription Tools ---

server.tool(
  "inksent_get_subscription_tiers",
  "Get available subscription tiers and pricing. Use service='premium' for business letters or service='inmate' for inmate correspondence.",
  {
    service: z.enum(["premium", "inmate"]).default("premium"),
  },
  async ({ service }) => formatResult(await client.getSubscriptionTiers(service))
);

server.tool(
  "inksent_get_subscription",
  "Get the authenticated user's current active subscription",
  {},
  async () => formatResult(await client.getCurrentSubscription())
);

server.tool(
  "inksent_subscribe",
  "Subscribe to a letter plan tier. Requires authentication.",
  { tierId: z.string().min(1) },
  async ({ tierId }) => formatResult(await client.subscribe(tierId))
);

server.tool(
  "inksent_cancel_subscription",
  "Cancel the authenticated user's active subscription",
  {},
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
