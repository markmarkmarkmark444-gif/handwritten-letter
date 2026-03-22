const DEFAULT_BASE_URL = "http://localhost:3000";

export class ApiClient {
  private baseUrl: string;
  private token: string | null;

  constructor(baseUrl?: string, token?: string) {
    this.baseUrl = (baseUrl || DEFAULT_BASE_URL).replace(/\/+$/, "");
    this.token = token || null;
  }

  private async request(
    method: string,
    path: string,
    body?: Record<string, unknown>,
    requiresAuth = false
  ): Promise<{ ok: boolean; status: number; data: unknown }> {
    if (requiresAuth && !this.token) {
      return {
        ok: false,
        status: 401,
        data: { error: "Not authenticated. Use inksent_login first." },
      };
    }

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (this.token) {
      headers["Authorization"] = `Bearer ${this.token}`;
    }

    const res = await fetch(`${this.baseUrl}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });

    const data = await res.json().catch(() => ({}));
    return { ok: res.ok, status: res.status, data };
  }

  setToken(token: string) {
    this.token = token;
  }

  // Auth
  async login(email: string, password: string) {
    return this.request("POST", "/api/auth/login", { email, password });
  }

  async signup(
    email: string,
    password: string,
    fullName: string,
    serviceType: string,
    companyName?: string
  ) {
    return this.request("POST", "/api/auth/signup", {
      email,
      password,
      fullName,
      serviceType,
      companyName,
    });
  }

  async getProfile() {
    return this.request("GET", "/api/auth/me", undefined, true);
  }

  // Letters
  async getStyles() {
    return this.request("GET", "/api/letters/styles");
  }

  async generateLetter(
    text: string,
    style?: string,
    recipientName?: string,
    senderName?: string
  ) {
    return this.request("POST", "/api/letters/generate", {
      text,
      style,
      recipientName,
      senderName,
    });
  }

  // Orders
  async createOrder(
    recipientName: string,
    letterText: string,
    letterStyle?: string,
    recipientAddress?: string
  ) {
    return this.request(
      "POST",
      "/api/orders",
      { recipientName, letterText, letterStyle, recipientAddress },
      true
    );
  }

  async listOrders(limit?: number, offset?: number) {
    const params = new URLSearchParams();
    if (limit) params.set("limit", String(limit));
    if (offset) params.set("offset", String(offset));
    const query = params.toString();
    return this.request(
      "GET",
      `/api/orders${query ? `?${query}` : ""}`,
      undefined,
      true
    );
  }

  async getOrder(id: string) {
    return this.request("GET", `/api/orders/${id}`, undefined, true);
  }

  // Subscriptions
  async getSubscriptionTiers(service?: string) {
    const query = service ? `?service=${service}` : "";
    return this.request("GET", `/api/subscriptions/tiers${query}`);
  }

  async getCurrentSubscription() {
    return this.request("GET", "/api/subscriptions/current", undefined, true);
  }

  async subscribe(tierId: string) {
    return this.request("POST", "/api/subscriptions/subscribe", { tierId }, true);
  }

  async cancelSubscription() {
    return this.request("POST", "/api/subscriptions/cancel", undefined, true);
  }
}
