import { useState, useEffect, useCallback } from 'react';
import { stockDataService, StockQuote, HistoricalData, CompanyInfo } from '@/services/stockDataService';

export function useStockQuote(symbol: string) {
  const [data, setData] = useState<StockQuote | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchQuote = useCallback(async () => {
    if (!symbol) return;
    
    try {
      setLoading(true);
      setError(null);
      const quote = await stockDataService.getQuote(symbol);
      setData(quote);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch quote');
    } finally {
      setLoading(false);
    }
  }, [symbol]);

  useEffect(() => {
    fetchQuote();
  }, [fetchQuote]);

  return { data, loading, error, refetch: fetchQuote };
}

export function useStockQuotes(symbols: string[]) {
  const [data, setData] = useState<StockQuote[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchQuotes = useCallback(async () => {
    if (!symbols.length) return;
    
    try {
      setLoading(true);
      setError(null);
      const quotes = await stockDataService.getQuotes(symbols);
      setData(quotes);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch quotes');
    } finally {
      setLoading(false);
    }
  }, [symbols]);

  useEffect(() => {
    fetchQuotes();
  }, [fetchQuotes]);

  // Set up real-time updates
  useEffect(() => {
    if (!symbols.length) return;

    const unsubscribe = stockDataService.subscribeToRealTimeUpdates(
      symbols,
      (updatedQuote) => {
        setData(prevData => 
          prevData.map(quote => 
            quote.symbol === updatedQuote.symbol ? updatedQuote : quote
          )
        );
      }
    );

    return unsubscribe;
  }, [symbols]);

  return { data, loading, error, refetch: fetchQuotes };
}

export function useHistoricalData(symbol: string, period: string = '1y') {
  const [data, setData] = useState<HistoricalData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchHistoricalData = useCallback(async () => {
    if (!symbol) return;
    
    try {
      setLoading(true);
      setError(null);
      const historicalData = await stockDataService.getHistoricalData(symbol, period);
      setData(historicalData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch historical data');
    } finally {
      setLoading(false);
    }
  }, [symbol, period]);

  useEffect(() => {
    fetchHistoricalData();
  }, [fetchHistoricalData]);

  return { data, loading, error, refetch: fetchHistoricalData };
}

export function useCompanyInfo(symbol: string) {
  const [data, setData] = useState<CompanyInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCompanyInfo = useCallback(async () => {
    if (!symbol) return;
    
    try {
      setLoading(true);
      setError(null);
      const companyInfo = await stockDataService.getCompanyInfo(symbol);
      setData(companyInfo);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch company info');
    } finally {
      setLoading(false);
    }
  }, [symbol]);

  useEffect(() => {
    fetchCompanyInfo();
  }, [fetchCompanyInfo]);

  return { data, loading, error, refetch: fetchCompanyInfo };
}

export function useMarketStatus() {
  const [isOpen, setIsOpen] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const checkMarketStatus = async () => {
      try {
        setError(null);
        const status = await stockDataService.getMarketStatus();
        setIsOpen(status.isOpen);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to check market status');
      } finally {
        setLoading(false);
      }
    };

    checkMarketStatus();
    
    // Check market status every minute
    const interval = setInterval(checkMarketStatus, 60000);
    return () => clearInterval(interval);
  }, []);

  return { isOpen, loading, error };
}

// Real-time price streaming hook
export function useRealTimeQuotes(symbols: string[], interval: number = 30000) {
  const [quotes, setQuotes] = useState<Record<string, StockQuote>>({});
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    if (!symbols.length) return;

    setConnected(true);
    
    const unsubscribe = stockDataService.subscribeToRealTimeUpdates(
      symbols,
      (quote) => {
        setQuotes(prev => ({
          ...prev,
          [quote.symbol]: quote
        }));
      }
    );

    return () => {
      unsubscribe();
      setConnected(false);
    };
  }, [symbols, interval]);

  return { quotes, connected };
}

// Technical indicators calculation hook
export function useTechnicalIndicators(historicalData: HistoricalData[]) {
  const [indicators, setIndicators] = useState<{
    sma20: number[];
    sma50: number[];
    rsi: number[];
    macd: { line: number[]; signal: number[]; histogram: number[] };
    bollinger: { upper: number[]; lower: number[]; middle: number[] };
  } | null>(null);

  useEffect(() => {
    if (!historicalData.length) return;

    const calculateSMA = (data: number[], period: number): number[] => {
      const sma = [];
      for (let i = period - 1; i < data.length; i++) {
        const sum = data.slice(i - period + 1, i + 1).reduce((a, b) => a + b, 0);
        sma.push(sum / period);
      }
      return sma;
    };

    const calculateRSI = (data: number[], period: number = 14): number[] => {
      const rsi = [];
      const gains = [];
      const losses = [];

      for (let i = 1; i < data.length; i++) {
        const change = data[i] - data[i - 1];
        gains.push(change > 0 ? change : 0);
        losses.push(change < 0 ? Math.abs(change) : 0);

        if (i >= period) {
          const avgGain = gains.slice(-period).reduce((a, b) => a + b) / period;
          const avgLoss = losses.slice(-period).reduce((a, b) => a + b) / period;
          const rs = avgGain / avgLoss;
          const rsiValue = 100 - (100 / (1 + rs));
          rsi.push(rsiValue);
        }
      }

      return rsi;
    };

    const calculateBollingerBands = (data: number[], period: number = 20, stdDev: number = 2) => {
      const sma = calculateSMA(data, period);
      const upper = [];
      const lower = [];

      for (let i = 0; i < sma.length; i++) {
        const slice = data.slice(i, i + period);
        const mean = sma[i];
        const variance = slice.reduce((acc, val) => acc + Math.pow(val - mean, 2), 0) / period;
        const standardDeviation = Math.sqrt(variance);

        upper.push(mean + (standardDeviation * stdDev));
        lower.push(mean - (standardDeviation * stdDev));
      }

      return { upper, lower, middle: sma };
    };

    const closes = historicalData.map(d => d.close);
    
    const sma20 = calculateSMA(closes, 20);
    const sma50 = calculateSMA(closes, 50);
    const rsi = calculateRSI(closes);
    const bollinger = calculateBollingerBands(closes);
    
    // Simplified MACD calculation
    const ema12 = calculateSMA(closes, 12);
    const ema26 = calculateSMA(closes, 26);
    const macdLine = ema12.slice(14).map((val, i) => val - ema26[i]);
    const signalLine = calculateSMA(macdLine, 9);
    const histogram = macdLine.slice(8).map((val, i) => val - signalLine[i]);

    setIndicators({
      sma20,
      sma50,
      rsi,
      macd: { line: macdLine, signal: signalLine, histogram },
      bollinger
    });
  }, [historicalData]);

  return indicators;
}