const config = {
  port: process.env.PORT || 3000,
  databaseUrl: process.env.DATABASE_URL || 'postgres://localhost:5432/handwritten_letter',
  jwtSecret: process.env.JWT_SECRET || 'dev-secret-change-in-production',
  jwtExpiresIn: '7d',
  appUrl: process.env.APP_URL || 'http://localhost:3000',
  plausibleDomain: process.env.PLAUSIBLE_DOMAIN || '',  // e.g. 'inksent.com'
  stripe: {
    secretKey: process.env.STRIPE_SECRET_KEY || '',
    publishableKey: process.env.STRIPE_PUBLISHABLE_KEY || '',
    webhookSecret: process.env.STRIPE_WEBHOOK_SECRET || '',
  },
  sendgrid: {
    apiKey: process.env.SENDGRID_API_KEY || '',
    fromEmail: process.env.SENDGRID_FROM_EMAIL || 'noreply@handwrittenletter.com',
  },
  s3: {
    bucket: process.env.S3_BUCKET || '',
    region: process.env.S3_REGION || 'us-east-1',
    accessKeyId: process.env.S3_ACCESS_KEY_ID || '',
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY || '',
  },
  printful: {
    apiKey: process.env.PRINTFUL_API_KEY || '',
    baseUrl: 'https://api.printful.com',
    sandbox: process.env.NODE_ENV !== 'production',
    premiumVariantId: process.env.PRINTFUL_PREMIUM_VARIANT_ID || '',
    standardVariantId: process.env.PRINTFUL_STANDARD_VARIANT_ID || '',
  },
  subscriptionTiers: {
    premium: {
      starter: { id: 'premium_starter', name: 'Starter', price: 9900, letters: 50, interval: 'month' },
      growth: { id: 'premium_growth', name: 'Growth', price: 24900, letters: 200, interval: 'month' },
      pro: { id: 'premium_pro', name: 'Pro', price: 49900, letters: 500, interval: 'month' },
      payg: { id: 'premium_payg', name: 'Pay-as-you-go', pricePerLetter: 500 },
    },
    inmate: {
      basic: { id: 'inmate_basic', name: 'Basic', price: 2000, letters: 6, interval: 'month' },
      standard: { id: 'inmate_standard', name: 'Standard', price: 4000, letters: 15, interval: 'month' },
      payg: { id: 'inmate_payg', name: 'Pay-as-you-go', pricePerLetter: 500 },
    },
    soldier: {
      basic: { id: 'soldier_basic', name: 'Care Package', price: 999, letters: 5, interval: 'month' },
      standard: { id: 'soldier_standard', name: 'Platoon', price: 1999, letters: 15, interval: 'month' },
      payg: { id: 'soldier_payg', name: 'Pay-as-you-go', pricePerLetter: 250 },
    },
  },
};

module.exports = config;
