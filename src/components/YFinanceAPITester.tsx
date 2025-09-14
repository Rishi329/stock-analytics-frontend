'use client';

import { useState, useEffect } from 'react';
import { Search, TrendingUp, TrendingDown, AlertCircle, CheckCircle, RefreshCw } from 'lucide-react';
import { dataSourceService, StockQuote } from '@/services/dataSourceService';

export default function YFinanceAPITester() {
  const [symbol, setSymbol] = useState('AAPL');
  const [stockData, setStockData] = useState<StockQuote | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [apiStatus, setApiStatus] = useState<{
    status: string;
    responseTime: string;
    dataQuality: string;
    timestamp: string;
  } | null>(null);
  const [testResults, setTestResults] = useState<{
    symbol: string;
    success: boolean;
    data?: StockQuote;
    error?: string;
    timestamp: string;
    source?: string;
  }[]>([]);

  const popularStocks = ['AAPL', 'GOOGL', 'MSFT', 'AMZN', 'TSLA', 'NVDA', 'META', 'NFLX'];

  // Check API status on component mount
  useEffect(() => {
    checkApiStatus();
  }, []);

  const checkApiStatus = async () => {
    try {
      const response = await fetch('/api/yahoo-finance/status');
      const status = await response.json();
      setApiStatus(status);
    } catch (error) {
      console.error('Failed to check API status:', error);
      setApiStatus({
        status: 'error',
        responseTime: 'N/A',
        dataQuality: 'unknown',
        timestamp: new Date().toISOString()
      });
    }
  };

  const fetchStockData = async (stockSymbol: string) => {
    setLoading(true);
    setError(null);
    try {
      const data = await dataSourceService.getQuote(stockSymbol);
      setStockData(data);

      // Add to test results
      setTestResults(prev => [{
        symbol: stockSymbol,
        success: true,
        data,
        source: 'Yahoo Finance (Proxy)',
        timestamp: new Date().toLocaleTimeString()
      }, ...prev.slice(0, 9)]); // Keep last 10 results

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch stock data';
      setError(errorMessage);
      setStockData(null);

      // Add error to test results
      setTestResults(prev => [{
        symbol: stockSymbol,
        success: false,
        error: errorMessage,
        source: 'Yahoo Finance (Failed)',
        timestamp: new Date().toLocaleTimeString()
      }, ...prev.slice(0, 9)]);

    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (symbol.trim()) {
      fetchStockData(symbol.toUpperCase());
    }
  };

  const testMultipleStocks = async () => {
    setLoading(true);
    for (const stock of popularStocks.slice(0, 5)) {
      try {
        await fetchStockData(stock);
        // Small delay between requests
        await new Promise(resolve => setTimeout(resolve, 200));
      } catch (error) {
        console.error(`Error testing ${stock}:`, error);
      }
    }
    setLoading(false);
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(price);
  };

  const formatChange = (change: number, changePercent: number) => {
    const isPositive = change >= 0;
    const Icon = isPositive ? TrendingUp : TrendingDown;
    const colorClass = isPositive ? 'text-green-400' : 'text-red-400';

    return (
      <div className={`flex items-center space-x-1 ${colorClass}`}>
        <Icon className="w-4 h-4" />
        <span className="font-medium">
          {isPositive ? '+' : ''}{change.toFixed(2)} ({changePercent.toFixed(2)}%)
        </span>
      </div>
    );
  };

  return (
    <div className="p-6 bg-slate-900 rounded-xl border border-slate-700">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-white flex items-center">
          <TrendingUp className="w-6 h-6 mr-2 text-blue-400" />
          Yahoo Finance API Tester
        </h2>
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2 text-sm text-slate-400">
            <span>Source: {dataSourceService.getCurrentDataSource().toUpperCase()}</span>
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
          </div>
          <button
            onClick={checkApiStatus}
            className="px-3 py-1 bg-slate-700 hover:bg-slate-600 rounded text-xs text-white transition-colors"
          >
            Check Status
          </button>
        </div>
      </div>

      {/* API Status */}
      {apiStatus && (
        <div className={`mb-6 p-4 rounded-lg border ${
          apiStatus.status === 'healthy'
            ? 'bg-green-900/20 border-green-500/50'
            : 'bg-red-900/20 border-red-500/50'
        }`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              {apiStatus.status === 'healthy' ? (
                <CheckCircle className="w-5 h-5 text-green-400" />
              ) : (
                <AlertCircle className="w-5 h-5 text-red-400" />
              )}
              <div>
                <h4 className={`font-medium ${
                  apiStatus.status === 'healthy' ? 'text-green-400' : 'text-red-400'
                }`}>
                  Yahoo Finance API Status: {apiStatus.status.toUpperCase()}
                </h4>
                <div className="flex items-center space-x-4 text-sm text-slate-300 mt-1">
                  <span>Response Time: {apiStatus.responseTime}</span>
                  <span>Data Quality: {apiStatus.dataQuality}</span>
                  <span>Last Check: {new Date(apiStatus.timestamp).toLocaleTimeString()}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Search Form */}
      <form onSubmit={handleSearch} className="mb-6">
        <div className="flex space-x-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
            <input
              type="text"
              value={symbol}
              onChange={(e) => setSymbol(e.target.value)}
              placeholder="Enter stock symbol (e.g., AAPL)"
              className="w-full pl-10 pr-4 py-2 bg-slate-800 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:border-blue-400"
              disabled={loading}
            />
          </div>
          <button
            type="submit"
            disabled={loading || !symbol.trim()}
            className="px-4 py-2 bg-blue-500 hover:bg-blue-600 disabled:bg-slate-600 rounded-lg text-white font-medium transition-colors"
          >
            {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : 'Search'}
          </button>
        </div>
      </form>

      {/* Quick Test Buttons */}
      <div className="mb-6">
        <p className="text-sm text-slate-400 mb-3">Quick tests:</p>
        <div className="flex flex-wrap gap-2 mb-4">
          {popularStocks.map((stock) => (
            <button
              key={stock}
              onClick={() => fetchStockData(stock)}
              disabled={loading}
              className="px-3 py-1 bg-slate-700 hover:bg-slate-600 rounded text-sm text-white transition-colors disabled:opacity-50"
            >
              {stock}
            </button>
          ))}
        </div>
        <button
          onClick={testMultipleStocks}
          disabled={loading}
          className="px-4 py-2 bg-green-600 hover:bg-green-700 disabled:bg-slate-600 rounded-lg text-white font-medium transition-colors"
        >
          Test Multiple Stocks
        </button>
      </div>

      {/* Current Stock Data */}
      {stockData && (
        <div className="mb-6 p-4 bg-slate-800 rounded-lg border border-slate-600">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-lg font-semibold text-white">{stockData.symbol}</h3>
            <span className="text-xs text-slate-400">Last updated: {new Date(stockData.timestamp).toLocaleTimeString()}</span>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <p className="text-sm text-slate-400">Price</p>
              <p className="text-xl font-bold text-white">{formatPrice(stockData.price)}</p>
            </div>
            <div>
              <p className="text-sm text-slate-400">Change</p>
              {formatChange(stockData.change, stockData.changePercent)}
            </div>
            <div>
              <p className="text-sm text-slate-400">Volume</p>
              <p className="text-white font-medium">{stockData.volume?.toLocaleString() || 'N/A'}</p>
            </div>
            <div>
              <p className="text-sm text-slate-400">Market Cap</p>
              <p className="text-white font-medium">
                {stockData.marketCap ? `$${(stockData.marketCap / 1e9).toFixed(1)}B` : 'N/A'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Error Display */}
      {error && (
        <div className="mb-6 p-4 bg-red-900/20 border border-red-500/50 rounded-lg flex items-start space-x-3">
          <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="text-red-400 font-medium">Error</h4>
            <p className="text-red-300 text-sm">{error}</p>
          </div>
        </div>
      )}

      {/* Test Results */}
      {testResults.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-white mb-3 flex items-center">
            Test Results
            <span className="ml-2 text-xs bg-slate-700 px-2 py-1 rounded">{testResults.length}</span>
          </h3>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {testResults.map((result, index) => (
              <div
                key={index}
                className={`flex items-center justify-between p-3 rounded-lg border ${
                  result.success
                    ? 'bg-green-900/20 border-green-500/50'
                    : 'bg-red-900/20 border-red-500/50'
                }`}
              >
                <div className="flex items-center space-x-3">
                  {result.success ? (
                    <CheckCircle className="w-4 h-4 text-green-400" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-red-400" />
                  )}
                  <div>
                    <span className="text-white font-medium">{result.symbol}</span>
                    {result.source && (
                      <span className="ml-2 text-xs bg-slate-600 px-2 py-1 rounded text-slate-300">
                        {result.source}
                      </span>
                    )}
                  </div>
                  {result.success && result.data ? (
                    <div className="text-sm text-slate-300">
                      {formatPrice(result.data.price)}
                      <span className={result.data.change >= 0 ? 'text-green-400 ml-2' : 'text-red-400 ml-2'}>
                        ({result.data.changePercent.toFixed(2)}%)
                      </span>
                    </div>
                  ) : (
                    <span className="text-sm text-red-300">{result.error}</span>
                  )}
                </div>
                <span className="text-xs text-slate-400">{result.timestamp}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}