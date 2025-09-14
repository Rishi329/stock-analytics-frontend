// API Configuration for Stock Data Services
// Get free API keys from these providers:

export const API_CONFIG = {
  // Finnhub.io - Free tier: 60 API calls/minute
  // Sign up at: https://finnhub.io/register
  FINNHUB_API_KEY: process.env.NEXT_PUBLIC_FINNHUB_API_KEY || 'demo',

  // Alpha Vantage - Free tier: 25 API calls/day, 5 calls/minute  
  // Sign up at: https://www.alphavantage.co/support/#api-key
  ALPHA_VANTAGE_API_KEY: process.env.NEXT_PUBLIC_ALPHA_VANTAGE_API_KEY || 'demo',

  // Twelve Data - Free tier: 800 API calls/day
  // Sign up at: https://twelvedata.com/pricing
  TWELVE_DATA_API_KEY: process.env.NEXT_PUBLIC_TWELVE_DATA_API_KEY || 'demo',

  // Financial Modeling Prep - Free tier: 250 API calls/day
  // Sign up at: https://site.financialmodelingprep.com/developer/docs
  FMP_API_KEY: process.env.NEXT_PUBLIC_FMP_API_KEY || 'demo',

  // IEX Cloud - Free tier: 50,000 API calls/month
  // Sign up at: https://iexcloud.io/pricing
  IEX_API_KEY: process.env.NEXT_PUBLIC_IEX_API_KEY || 'demo',

  // API Endpoints
  ENDPOINTS: {
    FINNHUB: 'https://finnhub.io/api/v1',
    ALPHA_VANTAGE: 'https://www.alphavantage.co/query',
    TWELVE_DATA: 'https://api.twelvedata.com',
    FMP: 'https://financialmodelingprep.com/api/v3',
    IEX: 'https://cloud.iexapis.com/stable',
    YAHOO_PROXY: 'https://query1.finance.yahoo.com/v8/finance/chart'
  },

  // Cache settings
  CACHE_DURATION: 60000, // 1 minute
  
  // Real-time update interval
  REALTIME_INTERVAL: 30000, // 30 seconds
};

// Instructions for users to set up API keys
export const SETUP_INSTRUCTIONS = `
🚀 SETUP INSTRUCTIONS FOR REAL STOCK DATA:

1. Create a .env.local file in the root directory of your project

2. Get FREE API keys from these providers (all have generous free tiers):

   📊 FINNHUB (Recommended - 60 calls/minute):
   - Visit: https://finnhub.io/register
   - Sign up for free account
   - Add to .env.local: NEXT_PUBLIC_FINNHUB_API_KEY=d30fc01r01qnmrsea5egd30fc01r01qnmrsea5f0

   📈 ALPHA VANTAGE (25 calls/day):
   - Visit: https://www.alphavantage.co/support/#api-key
   - Get free key instantly
   - Add to .env.local: NEXT_PUBLIC_ALPHA_VANTAGE_API_KEY=FX6YUV1XLR9Q9MC7

   📊 TWELVE DATA (800 calls/day):
   - Visit: https://twelvedata.com/pricing
   - Sign up for free tier
   - Add to .env.local: NEXT_PUBLIC_TWELVE_DATA_API_KEY=033fe96c898448e8b5bb5ebb68c7c14d

   💰 FMP (250 calls/day):
   - Visit: https://site.financialmodelingprep.com/developer/docs
   - Register for free
   - Add to .env.local: NEXT_PUBLIC_FMP_API_KEY=3tZthYoIqJmYk5lzVFQ0nwVryGBt8Efm 



3. Example .env.local file:
   NEXT_PUBLIC_FINNHUB_API_KEY=your_finnhub_key_here
   NEXT_PUBLIC_ALPHA_VANTAGE_API_KEY=your_alphavantage_key_here
   NEXT_PUBLIC_TWELVE_DATA_API_KEY=your_twelvedata_key_here
   NEXT_PUBLIC_FMP_API_KEY=your_fmp_key_here
   NEXT_PUBLIC_IEX_API_KEY=your_iex_key_here

4. Restart your development server after adding keys

💡 TIP: The app works with fallback data even without API keys, 
   but real keys give you accurate, live stock prices!

🔥 With API keys configured, you'll get:
   ✅ Real-time stock prices
   ✅ Live market data
   ✅ Historical charts  
   ✅ Accurate volume data
   ✅ Real company information
   ✅ Automatic failover between providers
`;

// Check if API keys are configured
export function checkApiConfiguration(): {
  configured: boolean;
  availableProviders: string[];
  missingProviders: string[];
} {
  const providers = [
    { name: 'Finnhub', key: API_CONFIG.FINNHUB_API_KEY },
    { name: 'Alpha Vantage', key: API_CONFIG.ALPHA_VANTAGE_API_KEY },
    { name: 'Twelve Data', key: API_CONFIG.TWELVE_DATA_API_KEY },
    { name: 'FMP', key: API_CONFIG.FMP_API_KEY },
    { name: 'IEX Cloud', key: API_CONFIG.IEX_API_KEY },
  ];

  const availableProviders = providers
    .filter(p => p.key && p.key !== 'demo')
    .map(p => p.name);

  const missingProviders = providers
    .filter(p => !p.key || p.key === 'demo')
    .map(p => p.name);

  return {
    configured: availableProviders.length > 0,
    availableProviders,
    missingProviders
  };
}

export default API_CONFIG;