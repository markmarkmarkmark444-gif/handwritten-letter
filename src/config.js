const config = {
  port: process.env.PORT || 3000,
  databaseUrl: process.env.DATABASE_URL || 'postgres://localhost:5432/handwritten_letter',
  jwtSecret: process.env.JWT_SECRET || 'dev-secret-change-in-production',
  jwtExpiresIn: '7d',
  stripe: {
    secretKey: process.env.STRIPE_SECRET_KEY || '',
    webhookSecret: process.env.STRIPE_WEBHOOK_SECRET || '',
  },
  sendgrid: {
    apiKey: process.env.SENDGRID_API_KEY || '',
    fromEmail: process.env.SENDGRID_FROM_EMAIL || 'noreply@handwrittenletter.com',
  },
  printful: {
    apiKey: process.env.PRINTFUL_API_KEY || '',
    baseUrl: 'https://api.printful.com',
  },
  subscriptionTiers: {
    premium: {
      starter: { id: 'premium_starter', name: 'Starter', price: 9900, letters: 50, interval: 'month' },
      growth: { id: 'premium_growth', name: 'Growth', price: 24900, letters: 200, interval: 'month' },
      pro: { id: 'premium_pro', name: 'Pro', price: 49900, letters: 500, interval: 'month' },
      payg: { id: 'premium_payg', name: 'Pay-as-you-go', pricePerLetter: 1000 },
    },
    inmate: {
      basic: { id: 'inmate_basic', name: 'Basic', price: 3900, letters: 20, interval: 'month' },
      premium: { id: 'inmate_premium', name: 'Premium', price: 7900, letters: 50, interval: 'month' },
      payg: { id: 'inmate_payg', name: 'Pay-as-you-go', pricePerLetter: 250 },
    },
  },
};

module.exports = config;
