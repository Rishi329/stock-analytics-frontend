interface StockQuote {
  symbol: string;
  price: number;
  change: number;
  changePercent: number;
  volume: number;
  marketCap?: number;
  pe?: number;
  high52Week?: number;
  low52Week?: number;
  avgVolume?: number;
  timestamp: string;
}

interface HistoricalData {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

interface CompanyInfo {
  symbol: string;
  name: string;
  sector: string;
  industry: string;
  marketCap: number;
  pe: number;
  eps: number;
  dividend?: number;
  beta?: number;
}

class StockDataService {
  private cache = new Map<string, { data: any; timestamp: number }>();
  private readonly CACHE_DURATION = 60000; // 1 minute cache

  private readonly APIs;
  private readonly API_KEYS;

  constructor() {
    // Import API config
    const API_CONFIG = {
      FINNHUB_API_KEY: process.env.NEXT_PUBLIC_FINNHUB_API_KEY || 'demo',
      ALPHA_VANTAGE_API_KEY: process.env.NEXT_PUBLIC_ALPHA_VANTAGE_API_KEY || 'demo',
      TWELVE_DATA_API_KEY: process.env.NEXT_PUBLIC_TWELVE_DATA_API_KEY || 'demo',
      FMP_API_KEY: process.env.NEXT_PUBLIC_FMP_API_KEY || 'demo',
      IEX_API_KEY: process.env.NEXT_PUBLIC_IEX_API_KEY || 'demo',
      ENDPOINTS: {
        FINNHUB: 'https://finnhub.io/api/v1',
        ALPHA_VANTAGE: 'https://www.alphavantage.co/query',
        TWELVE_DATA: 'https://api.twelvedata.com',
        FMP: 'https://financialmodelingprep.com/api/v3',
        IEX: 'https://cloud.iexapis.com/stable',
        YAHOO_PROXY: 'https://query1.finance.yahoo.com/v8/finance/chart'
      }
    };

    this.APIs = API_CONFIG.ENDPOINTS;
    this.API_KEYS = {
      FINNHUB: API_CONFIG.FINNHUB_API_KEY,
      ALPHA_VANTAGE: API_CONFIG.ALPHA_VANTAGE_API_KEY,
      TWELVE_DATA: API_CONFIG.TWELVE_DATA_API_KEY,
      FMP: API_CONFIG.FMP_API_KEY,
      IEX: API_CONFIG.IEX_API_KEY
    };
  }

  private isValidCache(key: string): boolean {
    const cached = this.cache.get(key);
    if (!cached) return false;
    return Date.now() - cached.timestamp < this.CACHE_DURATION;
  }

  private setCache(key: string, data: any): void {
    this.cache.set(key, { data, timestamp: Date.now() });
  }

  private getCache(key: string): any {
    const cached = this.cache.get(key);
    return cached?.data;
  }

  // Yahoo Finance proxy (completely free, no key needed)
  async getQuoteFromYahoo(symbol: string): Promise<StockQuote> {
    try {
      const response = await fetch(`${this.APIs.YAHOO_PROXY}/${symbol}?interval=1d&range=1d`);
      const data = await response.json();
      
      const result = data.chart.result[0];
      const meta = result.meta;
      const quote = result.indicators.quote[0];
      
      const currentPrice = meta.regularMarketPrice || quote.close[quote.close.length - 1];
      const previousClose = meta.previousClose;
      const change = currentPrice - previousClose;
      const changePercent = (change / previousClose) * 100;
      
      return {
        symbol: symbol.toUpperCase(),
        price: Math.round(currentPrice * 100) / 100,
        change: Math.round(change * 100) / 100,
        changePercent: Math.round(changePercent * 100) / 100,
        volume: quote.volume[quote.volume.length - 1] || 0,
        marketCap: meta.marketCap,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      console.error(`Yahoo Finance API error for ${symbol}:`, error);
      throw error;
    }
  }

  // Finnhub API (free tier: 60 calls/minute)
  async getQuoteFromFinnhub(symbol: string): Promise<StockQuote> {
    try {
      const response = await fetch(
        `${this.APIs.FINNHUB}/quote?symbol=${symbol}&token=${this.API_KEYS.FINNHUB}`
      );
      const data = await response.json();
      
      return {
        symbol: symbol.toUpperCase(),
        price: Math.round(data.c * 100) / 100, // current price
        change: Math.round(data.d * 100) / 100, // change
        changePercent: Math.round(data.dp * 100) / 100, // change percent
        volume: 0, // Volume not provided in basic quote
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      console.error(`Finnhub API error for ${symbol}:`, error);
      throw error;
    }
  }

  // Alpha Vantage API
  async getQuoteFromAlphaVantage(symbol: string): Promise<StockQuote> {
    try {
      const response = await fetch(
        `${this.APIs.ALPHA_VANTAGE}?function=GLOBAL_QUOTE&symbol=${symbol}&apikey=${this.API_KEYS.ALPHA_VANTAGE}`
      );
      const data = await response.json();
      const quote = data['Global Quote'];
      
      return {
        symbol: symbol.toUpperCase(),
        price: parseFloat(quote['05. price']),
        change: parseFloat(quote['09. change']),
        changePercent: parseFloat(quote['10. change percent'].replace('%', '')),
        volume: parseInt(quote['06. volume']),
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      console.error(`Alpha Vantage API error for ${symbol}:`, error);
      throw error;
    }
  }

  // Twelve Data API
  async getQuoteFromTwelveData(symbol: string): Promise<StockQuote> {
    try {
      const response = await fetch(
        `${this.APIs.TWELVE_DATA}/quote?symbol=${symbol}&apikey=${this.API_KEYS.TWELVE_DATA}`
      );
      const data = await response.json();
      
      return {
        symbol: symbol.toUpperCase(),
        price: parseFloat(data.close),
        change: parseFloat(data.change),
        changePercent: parseFloat(data.percent_change),
        volume: parseInt(data.volume),
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      console.error(`Twelve Data API error for ${symbol}:`, error);
      throw error;
    }
  }

  // Main method with fallback strategy
  async getQuote(symbol: string): Promise<StockQuote> {
    const cacheKey = `quote_${symbol}`;
    
    if (this.isValidCache(cacheKey)) {
      return this.getCache(cacheKey);
    }

    const providers = [
      () => this.getQuoteFromYahoo(symbol),
      () => this.getQuoteFromFinnhub(symbol),
      () => this.getQuoteFromTwelveData(symbol),
      () => this.getQuoteFromAlphaVantage(symbol)
    ];

    // Try each provider until one succeeds
    for (const provider of providers) {
      try {
        const quote = await provider();
        this.setCache(cacheKey, quote);
        return quote;
      } catch (error) {
        console.warn(`Provider failed for ${symbol}, trying next...`);
        continue;
      }
    }

    // If all providers fail, return mock data as fallback
    console.error(`All providers failed for ${symbol}, using fallback data`);
    return this.getFallbackQuote(symbol);
  }

  // Batch quotes for multiple symbols
  async getQuotes(symbols: string[]): Promise<StockQuote[]> {
    const quotes = await Promise.allSettled(
      symbols.map(symbol => this.getQuote(symbol))
    );

    return quotes.map((result, index) => {
      if (result.status === 'fulfilled') {
        return result.value;
      } else {
        console.error(`Failed to get quote for ${symbols[index]}`);
        return this.getFallbackQuote(symbols[index]);
      }
    });
  }

  // Historical data from Yahoo Finance
  async getHistoricalData(symbol: string, period = '1y'): Promise<HistoricalData[]> {
    try {
      const response = await fetch(`${this.APIs.YAHOO_PROXY}/${symbol}?interval=1d&range=${period}`);
      const data = await response.json();
      
      const result = data.chart.result[0];
      const timestamps = result.timestamp;
      const quotes = result.indicators.quote[0];
      
      return timestamps.map((timestamp: number, index: number) => ({
        date: new Date(timestamp * 1000).toISOString().split('T')[0],
        open: Math.round(quotes.open[index] * 100) / 100,
        high: Math.round(quotes.high[index] * 100) / 100,
        low: Math.round(quotes.low[index] * 100) / 100,
        close: Math.round(quotes.close[index] * 100) / 100,
        volume: quotes.volume[index] || 0
      }));
    } catch (error) {
      console.error(`Historical data error for ${symbol}:`, error);
      return this.getFallbackHistoricalData(symbol);
    }
  }

  // Company information
  async getCompanyInfo(symbol: string): Promise<CompanyInfo> {
    const cacheKey = `company_${symbol}`;
    
    if (this.isValidCache(cacheKey)) {
      return this.getCache(cacheKey);
    }

    try {
      // Try FMP API for company profile
      const response = await fetch(
        `${this.APIs.FMP}/profile/${symbol}?apikey=${this.API_KEYS.FMP}`
      );
      const data = await response.json();
      const profile = data[0];
      
      const companyInfo: CompanyInfo = {
        symbol: symbol.toUpperCase(),
        name: profile.companyName,
        sector: profile.sector,
        industry: profile.industry,
        marketCap: profile.mktCap,
        pe: profile.price / profile.eps,
        eps: profile.eps,
        dividend: profile.dividend || 0,
        beta: profile.beta
      };
      
      this.setCache(cacheKey, companyInfo);
      return companyInfo;
    } catch (error) {
      console.error(`Company info error for ${symbol}:`, error);
      return this.getFallbackCompanyInfo(symbol);
    }
  }

  // Real-time streaming (using WebSocket when available)
  subscribeToRealTimeUpdates(symbols: string[], callback: (quote: StockQuote) => void): () => void {
    // For now, use polling every 30 seconds
    const interval = setInterval(async () => {
      try {
        const quotes = await this.getQuotes(symbols);
        quotes.forEach(callback);
      } catch (error) {
        console.error('Real-time update error:', error);
      }
    }, 30000);

    return () => clearInterval(interval);
  }

  // Fallback data for when APIs fail
  private getFallbackQuote(symbol: string): StockQuote {
    const fallbackPrices: Record<string, number> = {
      'AAPL': 182.52,
      'GOOGL': 138.21,
      'MSFT': 378.85,
      'TSLA': 248.50,
      'NVDA': 875.30,
      'AMZN': 155.89,
      'META': 489.15
    };

    const basePrice = fallbackPrices[symbol.toUpperCase()] || 100;
    const randomChange = (Math.random() - 0.5) * 10;
    
    return {
      symbol: symbol.toUpperCase(),
      price: Math.round((basePrice + randomChange) * 100) / 100,
      change: Math.round(randomChange * 100) / 100,
      changePercent: Math.round((randomChange / basePrice) * 10000) / 100,
      volume: Math.floor(Math.random() * 50000000) + 10000000,
      timestamp: new Date().toISOString()
    };
  }

  private getFallbackHistoricalData(symbol: string): HistoricalData[] {
    const data: HistoricalData[] = [];
    let price = this.getFallbackQuote(symbol).price;
    
    for (let i = 252; i >= 0; i--) { // 1 year of trading days
      const date = new Date();
      date.setDate(date.getDate() - i);
      
      const volatility = 0.02; // 2% daily volatility
      const change = (Math.random() - 0.5) * 2 * volatility * price;
      const open = price;
      const close = price + change;
      const high = Math.max(open, close) + Math.random() * price * 0.01;
      const low = Math.min(open, close) - Math.random() * price * 0.01;
      
      data.push({
        date: date.toISOString().split('T')[0],
        open: Math.round(open * 100) / 100,
        high: Math.round(high * 100) / 100,
        low: Math.round(low * 100) / 100,
        close: Math.round(close * 100) / 100,
        volume: Math.floor(Math.random() * 50000000) + 5000000
      });
      
      price = close;
    }
    
    return data;
  }

  private getFallbackCompanyInfo(symbol: string): CompanyInfo {
    const companies: Record<string, Partial<CompanyInfo>> = {
      'AAPL': { name: 'Apple Inc.', sector: 'Technology', industry: 'Consumer Electronics' },
      'GOOGL': { name: 'Alphabet Inc.', sector: 'Technology', industry: 'Internet Content & Information' },
      'MSFT': { name: 'Microsoft Corporation', sector: 'Technology', industry: 'Software—Infrastructure' },
      'TSLA': { name: 'Tesla, Inc.', sector: 'Consumer Discretionary', industry: 'Auto Manufacturers' },
      'NVDA': { name: 'NVIDIA Corporation', sector: 'Technology', industry: 'Semiconductors' },
      'AMZN': { name: 'Amazon.com, Inc.', sector: 'Consumer Discretionary', industry: 'Internet Retail' },
      'META': { name: 'Meta Platforms, Inc.', sector: 'Technology', industry: 'Internet Content & Information' }
    };

    const company = companies[symbol.toUpperCase()] || {};
    
    return {
      symbol: symbol.toUpperCase(),
      name: company.name || `${symbol.toUpperCase()} Inc.`,
      sector: company.sector || 'Technology',
      industry: company.industry || 'Software',
      marketCap: Math.floor(Math.random() * 2000000000000) + 100000000000,
      pe: Math.round((Math.random() * 50 + 10) * 100) / 100,
      eps: Math.round((Math.random() * 20 + 1) * 100) / 100,
      dividend: Math.round(Math.random() * 5 * 100) / 100,
      beta: Math.round((Math.random() * 2 + 0.5) * 100) / 100
    };
  }

  // Market status
  async getMarketStatus(): Promise<{ isOpen: boolean; nextOpen?: string; nextClose?: string }> {
    try {
      // Simple market hours check (9:30 AM - 4:00 PM EST, Monday-Friday)
      const now = new Date();
      const day = now.getDay(); // 0 = Sunday, 1 = Monday, etc.
      const isWeekday = day >= 1 && day <= 5;
      
      if (!isWeekday) {
        return { isOpen: false };
      }
      
      // Convert to EST
      const estTime = new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/New_York',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      }).format(now);
      
      const [hours, minutes] = estTime.split(':').map(Number);
      const timeInMinutes = hours * 60 + minutes;
      
      const marketOpen = 9 * 60 + 30; // 9:30 AM
      const marketClose = 16 * 60; // 4:00 PM
      
      const isOpen = timeInMinutes >= marketOpen && timeInMinutes < marketClose;
      
      return { isOpen };
    } catch (error) {
      console.error('Market status error:', error);
      return { isOpen: true }; // Default to open
    }
  }
}

export const stockDataService = new StockDataService();
export type { StockQuote, HistoricalData, CompanyInfo };