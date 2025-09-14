import { useState, useEffect, useCallback } from 'react';
import { robustStockDataService as realStockDataService, StockQuote, HistoricalData } from '@/services/robustStockDataService';

export function useStockQuote(symbol: string) {
  const [data, setData] = useState<StockQuote | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchQuote = useCallback(async () => {
    if (!symbol) return;
    
    try {
      setLoading(true);
      setError(null);
      const quote = await realStockDataService.getQuote(symbol);
      setData(quote);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch quote');
      console.error('Quote fetch error:', err);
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
    if (!symbols.length) {
      setData([]);
      setLoading(false);
      return;
    }
    
    try {
      setLoading(true);
      setError(null);
      const quotes = await realStockDataService.getQuotes(symbols);
      setData(quotes);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch quotes');
      console.error('Quotes fetch error:', err);
    } finally {
      setLoading(false);
    }
  }, [symbols.join(',')]); // Use join to properly detect array changes

  useEffect(() => {
    fetchQuotes();
  }, [fetchQuotes]);

  return { data, loading, error, refetch: fetchQuotes };
}

export function useHistoricalData(symbol: string, period = '1y') {
  const [data, setData] = useState<HistoricalData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchHistoricalData = useCallback(async () => {
    if (!symbol) return;
    
    try {
      setLoading(true);
      setError(null);
      const historicalData = await realStockDataService.getHistoricalData(symbol, period);
      setData(historicalData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch historical data');
      console.error('Historical data fetch error:', err);
    } finally {
      setLoading(false);
    }
  }, [symbol, period]);

  useEffect(() => {
    fetchHistoricalData();
  }, [fetchHistoricalData]);

  return { data, loading, error, refetch: fetchHistoricalData };
}

export function useMarketStatus() {
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchMarketStatus = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const status = await realStockDataService.getMarketStatus();
      setIsOpen(status.isOpen);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch market status');
      console.error('Market status fetch error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMarketStatus();
    
    // Update market status every 5 minutes
    const interval = setInterval(fetchMarketStatus, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [fetchMarketStatus]);

  return { isOpen, loading, error, refetch: fetchMarketStatus };
}

export function useRealTimeQuotes(symbols: string[], updateInterval = 30000) {
  const [quotes, setQuotes] = useState<Record<string, StockQuote>>({});
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    if (!symbols.length) return;

    let intervalId: NodeJS.Timeout;
    
    const updateQuotes = async () => {
      try {
        setConnected(true);
        const newQuotes = await realStockDataService.getQuotes(symbols);
        
        // Convert array to object for easy lookup
        const quotesMap = newQuotes.reduce((acc, quote) => {
          acc[quote.symbol] = quote;
          return acc;
        }, {} as Record<string, StockQuote>);
        
        setQuotes(quotesMap);
      } catch (error) {
        console.error('Real-time update error:', error);
        setConnected(false);
      }
    };

    // Initial fetch
    updateQuotes();

    // Set up polling
    intervalId = setInterval(updateQuotes, updateInterval);

    return () => {
      clearInterval(intervalId);
      setConnected(false);
    };
  }, [symbols.join(','), updateInterval]);

  return { quotes, connected };
}

export function useStockSearch() {
  const [results, setResults] = useState<Array<{symbol: string, name: string}>>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const search = useCallback(async (query: string) => {
    try {
      setLoading(true);
      setError(null);
      const searchResults = await realStockDataService.searchStocks(query);
      setResults(searchResults);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Search failed');
      console.error('Search error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  return { results, loading, error, search };
}