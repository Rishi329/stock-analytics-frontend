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

export type DataSource = 'yahoo' | 'finnhub' | 'alpha_vantage' | 'twelve_data' | 'fmp';

export interface DataSourceInfo {
  id: DataSource;
  name: string;
  description: string;
  rateLimit: string;
  features: string[];
  isActive: boolean;
}

class DataSourceService {
  private cache = new Map<string, { data: any; timestamp: number }>();
  private readonly CACHE_DURATION = 60000; // 1 minute cache
  private currentDataSource: DataSource = 'yahoo';

  private readonly APIs;
  private readonly API_KEYS;

  constructor() {
    const API_CONFIG = {
      FINNHUB_API_KEY: process.env.NEXT_PUBLIC_FINNHUB_API_KEY || 'demo',
      ALPHA_VANTAGE_API_KEY: process.env.NEXT_PUBLIC_ALPHA_VANTAGE_API_KEY || 'demo',
      TWELVE_DATA_API_KEY: process.env.NEXT_PUBLIC_TWELVE_DATA_API_KEY || 'demo',
      FMP_API_KEY: process.env.NEXT_PUBLIC_FMP_API_KEY || 'demo',
      ENDPOINTS: {
        FINNHUB: 'https://finnhub.io/api/v1',
        ALPHA_VANTAGE: 'https://www.alphavantage.co/query',
        TWELVE_DATA: 'https://api.twelvedata.com',
        FMP: 'https://financialmodelingprep.com/api/v3',
        YAHOO_PROXY: 'https://query1.finance.yahoo.com/v8/finance/chart'
      }
    };

    this.APIs = API_CONFIG.ENDPOINTS;
    this.API_KEYS = {
      FINNHUB: API_CONFIG.FINNHUB_API_KEY,
      ALPHA_VANTAGE: API_CONFIG.ALPHA_VANTAGE_API_KEY,
      TWELVE_DATA: API_CONFIG.TWELVE_DATA_API_KEY,
      FMP: API_CONFIG.FMP_API_KEY
    };
  }

  // Get available data sources
  getDataSources(): DataSourceInfo[] {
    return [
      {
        id: 'yahoo',
        name: 'Yahoo Finance',
        description: 'Free, reliable data with good coverage',
        rateLimit: 'No API key required',
        features: ['Real-time quotes', 'Historical data', 'Company info'],
        isActive: this.currentDataSource === 'yahoo'
      },
      {
        id: 'finnhub',
        name: 'Finnhub',
        description: 'Professional-grade financial data',
        rateLimit: '60 calls/minute',
        features: ['Real-time quotes', 'Company profiles', 'News'],
        isActive: this.currentDataSource === 'finnhub'
      },
      {
        id: 'alpha_vantage',
        name: 'Alpha Vantage',
        description: 'Popular financial API provider',
        rateLimit: '25 calls/day',
        features: ['Global quotes', 'Technical indicators'],
        isActive: this.currentDataSource === 'alpha_vantage'
      },
      {
        id: 'twelve_data',
        name: 'Twelve Data',
        description: 'High-quality financial data',
        rateLimit: '800 calls/day',
        features: ['Real-time data', 'Multiple exchanges'],
        isActive: this.currentDataSource === 'twelve_data'
      },
      {
        id: 'fmp',
        name: 'Financial Modeling Prep',
        description: 'Financial statements and metrics',
        rateLimit: '250 calls/day',
        features: ['Company profiles', 'Financial statements'],
        isActive: this.currentDataSource === 'fmp'
      }
    ];
  }

  // Set current data source
  setDataSource(source: DataSource): void {
    this.currentDataSource = source;
    this.cache.clear(); // Clear cache when switching sources
  }

  // Get current data source
  getCurrentDataSource(): DataSource {
    return this.currentDataSource;
  }

  // Clear cache method
  clearCache(): void {
    this.cache.clear();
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

  // Yahoo Finance implementation - Direct API calls with fallback to backend
  async getQuoteFromYahoo(symbol: string): Promise<StockQuote> {
    // Try direct Yahoo Finance API first
    try {
      return await this.getQuoteFromYahooDirectAPI(symbol);
    } catch (directError) {
      console.warn(`Direct Yahoo Finance API failed for ${symbol}, trying backend:`, directError);

      // Fallback to backend API
      try {
        return await this.getQuoteFromYahooBackend(symbol);
      } catch (backendError) {
        console.error(`Both Direct and Backend API failed for ${symbol}:`, backendError);
        throw new Error(`Failed to fetch data for ${symbol}: ${backendError.message}`);
      }
    }
  }

  // Direct Yahoo Finance API call via Next.js proxy
  private async getQuoteFromYahooDirectAPI(symbol: string): Promise<StockQuote> {
    const url = `/api/yahoo-finance?symbol=${symbol}&interval=1d&range=1d`;

    try {
      const response = await fetch(url);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Yahoo Finance proxy returned ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();

      // The proxy already formats the data in the expected format
      if (data.error) {
        throw new Error(data.error);
      }

      return {
        symbol: data.symbol,
        price: data.price,
        change: data.change,
        changePercent: data.changePercent,
        volume: data.volume || 0,
        marketCap: data.marketCap,
        pe: data.pe,
        high52Week: data.high52Week,
        low52Week: data.low52Week,
        avgVolume: data.avgVolume,
        timestamp: data.timestamp
      };
    } catch (error) {
      console.error(`Yahoo Finance proxy error for ${symbol}:`, error);
      throw error;
    }
  }

  // Backend API fallback
  private async getQuoteFromYahooBackend(symbol: string): Promise<StockQuote> {
    try {
      const response = await fetch(`http://localhost:8000/api/stocks?symbols=${symbol}&range=1D`, {
        headers: {
          'Authorization': 'Bearer dev_token'
        }
      });

      if (!response.ok) {
        throw new Error(`Backend API returned ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      const stockData = data[symbol];

      if (!stockData || !stockData.close || stockData.close.length === 0) {
        throw new Error(`No valid data from backend for ${symbol}`);
      }

      const currentPrice = stockData.close[stockData.close.length - 1];
      const previousClose = stockData.close.length > 1 ? stockData.close[stockData.close.length - 2] : currentPrice;
      const change = currentPrice - previousClose;
      const changePercent = previousClose !== 0 ? (change / previousClose) * 100 : 0;

      return {
        symbol: symbol.toUpperCase(),
        price: Math.round(currentPrice * 100) / 100,
        change: Math.round(change * 100) / 100,
        changePercent: Math.round(changePercent * 100) / 100,
        volume: stockData.volume[stockData.volume.length - 1] || 0,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      console.error(`Backend API error for ${symbol}:`, error);
      throw error;
    }
  }

  // Finnhub implementation
  async getQuoteFromFinnhub(symbol: string): Promise<StockQuote> {
    try {
      const response = await fetch(
        `${this.APIs.FINNHUB}/quote?symbol=${symbol}&token=${this.API_KEYS.FINNHUB}`
      );
      const data = await response.json();
      
      return {
        symbol: symbol.toUpperCase(),
        price: Math.round(data.c * 100) / 100,
        change: Math.round(data.d * 100) / 100,
        changePercent: Math.round(data.dp * 100) / 100,
        volume: 0,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      console.error(`Finnhub API error for ${symbol}:`, error);
      throw error;
    }
  }

  // Alpha Vantage implementation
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

  // Twelve Data implementation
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

  // FMP implementation
  async getQuoteFromFMP(symbol: string): Promise<StockQuote> {
    try {
      const response = await fetch(
        `${this.APIs.FMP}/quote/${symbol}?apikey=${this.API_KEYS.FMP}`
      );
      const data = await response.json();
      const quote = data[0];
      
      return {
        symbol: symbol.toUpperCase(),
        price: quote.price,
        change: quote.change,
        changePercent: quote.changesPercentage,
        volume: quote.volume,
        marketCap: quote.marketCap,
        pe: quote.pe,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      console.error(`FMP API error for ${symbol}:`, error);
      throw error;
    }
  }

  // Main method that uses the selected data source
  async getQuote(symbol: string): Promise<StockQuote> {
    const cacheKey = `quote_${this.currentDataSource}_${symbol}`;
    
    if (this.isValidCache(cacheKey)) {
      return this.getCache(cacheKey);
    }

    let quote: StockQuote;

    try {
      switch (this.currentDataSource) {
        case 'yahoo':
          quote = await this.getQuoteFromYahoo(symbol);
          break;
        case 'finnhub':
          quote = await this.getQuoteFromFinnhub(symbol);
          break;
        case 'alpha_vantage':
          quote = await this.getQuoteFromAlphaVantage(symbol);
          break;
        case 'twelve_data':
          quote = await this.getQuoteFromTwelveData(symbol);
          break;
        case 'fmp':
          quote = await this.getQuoteFromFMP(symbol);
          break;
        default:
          quote = await this.getQuoteFromYahoo(symbol);
      }

      this.setCache(cacheKey, quote);
      return quote;
    } catch (error) {
      console.error(`Error fetching quote from ${this.currentDataSource} for ${symbol}:`, error);
      // Fallback to Yahoo if primary source fails
      if (this.currentDataSource !== 'yahoo') {
        try {
          quote = await this.getQuoteFromYahoo(symbol);
          this.setCache(cacheKey, quote);
          return quote;
        } catch (fallbackError) {
          console.error('Fallback to Yahoo also failed:', fallbackError);
        }
      }
      throw error;
    }
  }

  // Historical data (primarily from Yahoo for now)
  async getHistoricalData(symbol: string, period = '1y'): Promise<HistoricalData[]> {
    try {
      // Map frontend periods to backend periods
      const periodMap: { [key: string]: string } = {
        '1d': '1D',
        '5d': '1W',
        '1m': '1M',
        '3m': '3M',
        '6m': '3M',
        '1y': '1Y',
        '2y': '1Y',
        '5y': '1Y'
      };
      
      const backendPeriod = periodMap[period] || '1Y';
      const response = await fetch(`http://localhost:8000/api/stocks?symbols=${symbol}&range=${backendPeriod}`, {
        headers: {
          'Authorization': 'Bearer dev_token'
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      const stockData = data[symbol];

      if (!stockData || !stockData.timestamps) {
        throw new Error(`No historical data available for symbol ${symbol}`);
      }
      
      return stockData.timestamps.map((timestamp: number, index: number) => ({
        date: new Date(timestamp).toISOString().split('T')[0],
        open: Math.round((stockData.open[index] || 0) * 100) / 100,
        high: Math.round((stockData.high[index] || 0) * 100) / 100,
        low: Math.round((stockData.low[index] || 0) * 100) / 100,
        close: Math.round((stockData.close[index] || 0) * 100) / 100,
        volume: stockData.volume[index] || 0
      }));
    } catch (error) {
      console.error(`Historical data error for ${symbol}:`, error);
      throw error;
    }
  }

  // Batch quotes
  async getQuotes(symbols: string[]): Promise<StockQuote[]> {
    const quotes = await Promise.allSettled(
      symbols.map(symbol => this.getQuote(symbol))
    );

    return quotes.map((result, index) => {
      if (result.status === 'fulfilled') {
        return result.value;
      } else {
        console.error(`Failed to get quote for ${symbols[index]}`);
        throw new Error(`Failed to get quote for ${symbols[index]}`);
      }
    });
  }
}

export const dataSourceService = new DataSourceService();
export type { StockQuote, HistoricalData };