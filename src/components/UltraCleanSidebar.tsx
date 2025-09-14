'use client';

import { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { 
  Search, 
  Plus, 
  X, 
  TrendingUp, 
  TrendingDown, 
  Activity,
  Circle,
  Zap,
  RefreshCw
} from 'lucide-react';
import { useStockSearch } from '@/hooks/useRealStockData';

const POPULAR_STOCKS = [
  { symbol: 'AAPL', name: 'Apple' },
  { symbol: 'MSFT', name: 'Microsoft' },
  { symbol: 'GOOGL', name: 'Alphabet' },
  { symbol: 'AMZN', name: 'Amazon' },
  { symbol: 'TSLA', name: 'Tesla' },
  { symbol: 'META', name: 'Meta' },
  { symbol: 'NVDA', name: 'NVIDIA' },
  { symbol: 'SPY', name: 'S&P 500' }
];

interface UltraCleanSidebarProps {
  symbols: string;
  onSymbolsChange: (symbols: string) => void;
  onFetch: () => void;
  loading: boolean;
  stockQuotes: any[];
  realTimeQuotes: Record<string, any>;
  isMarketOpen: boolean;
  connected: boolean;
}

export default function UltraCleanSidebar({
  symbols,
  onSymbolsChange,
  onFetch,
  loading,
  stockQuotes,
  realTimeQuotes,
  isMarketOpen,
  connected
}: UltraCleanSidebarProps) {
  const [searchValue, setSearchValue] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const { results, search } = useStockSearch();

  const symbolsList = symbols.split(',').map(s => s.trim()).filter(Boolean);

  const handleAddSymbol = (symbol: string) => {
    if (!symbolsList.includes(symbol.toUpperCase())) {
      const newSymbols = [...symbolsList, symbol.toUpperCase()].join(',');
      onSymbolsChange(newSymbols);
      onFetch();
    }
    setSearchValue('');
    setShowSearch(false);
  };

  const handleRemoveSymbol = (symbol: string) => {
    const newSymbols = symbolsList.filter(s => s !== symbol).join(',');
    onSymbolsChange(newSymbols);
    onFetch();
  };

  const handleSearch = (value: string) => {
    setSearchValue(value);
    if (value.length > 0) {
      search(value);
      setShowSearch(true);
    } else {
      setShowSearch(false);
    }
  };

  return (
    <div className="w-80 h-screen bg-white border-r border-gray-100 flex flex-col">
      {/* Header */}
      <div className="p-6 border-b border-gray-50">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-lg font-semibold text-gray-900">Portfolio</h1>
          <div className="flex items-center gap-2">
            <Circle 
              className={`w-2 h-2 ${isMarketOpen ? 'text-green-500 fill-green-500' : 'text-red-500 fill-red-500'}`} 
            />
            <span className="text-xs text-gray-500 font-medium">
              {isMarketOpen ? 'LIVE' : 'CLOSED'}
            </span>
          </div>
        </div>
        
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            type="text"
            placeholder="Add stocks..."
            value={searchValue}
            onChange={(e) => handleSearch(e.target.value)}
            className="pl-10 h-9 text-sm border-gray-200 bg-gray-50 focus:bg-white focus:border-blue-300 transition-colors"
          />
          
          {/* Search Dropdown */}
          {showSearch && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-50 max-h-48 overflow-y-auto">
              {results.length > 0 ? (
                results.map((stock) => (
                  <button
                    key={stock.symbol}
                    onClick={() => handleAddSymbol(stock.symbol)}
                    className="w-full px-3 py-2 text-left hover:bg-gray-50 flex items-center justify-between text-sm"
                  >
                    <div>
                      <div className="font-medium text-gray-900">{stock.symbol}</div>
                      <div className="text-xs text-gray-500">{stock.name}</div>
                    </div>
                    <Plus className="w-3 h-3 text-gray-400" />
                  </button>
                ))
              ) : (
                <div className="px-3 py-4 text-sm text-gray-500 text-center">
                  No stocks found
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Watchlist */}
      <div className="flex-1 overflow-y-auto">
        {symbolsList.length > 0 ? (
          <div className="p-4">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-medium text-gray-700">Watchlist</h2>
              <button 
                onClick={onFetch}
                disabled={loading}
                className="p-1 hover:bg-gray-100 rounded transition-colors"
              >
                <RefreshCw className={`w-3 h-3 text-gray-500 ${loading ? 'animate-spin' : ''}`} />
              </button>
            </div>
            
            <div className="space-y-1">
              {stockQuotes.map((quote) => {
                const isPositive = quote.change >= 0;
                const realTimeQuote = realTimeQuotes[quote.symbol] || quote;
                
                return (
                  <div 
                    key={quote.symbol}
                    className="group relative p-3 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-semibold text-sm text-gray-900">
                            {quote.symbol}
                          </span>
                          {quote.source && (
                            <Badge 
                              variant="outline" 
                              className="text-xs px-1 py-0 h-4 text-gray-500 border-gray-300"
                            >
                              {quote.source}
                            </Badge>
                          )}
                        </div>
                        <div className="text-xs text-gray-500 truncate">
                          {quote.name || 'Stock'}
                        </div>
                      </div>
                      
                      <div className="text-right">
                        <div className="font-semibold text-sm text-gray-900 mb-1">
                          ${realTimeQuote.price?.toFixed(2) || '0.00'}
                        </div>
                        <div className={`text-xs font-medium flex items-center justify-end gap-1 ${\n                          isPositive ? 'text-green-600' : 'text-red-600'\n                        }`}>\n                          {isPositive ? (\n                            <TrendingUp className=\"w-3 h-3\" />\n                          ) : (\n                            <TrendingDown className=\"w-3 h-3\" />\n                          )}\n                          {Math.abs(realTimeQuote.changePercent || 0).toFixed(2)}%\n                        </div>\n                      </div>\n                    </div>\n                    \n                    {/* Remove button */}\n                    <button\n                      onClick={() => handleRemoveSymbol(quote.symbol)}\n                      className=\"absolute top-2 right-2 opacity-0 group-hover:opacity-100 p-1 hover:bg-gray-200 rounded transition-all\"\n                    >\n                      <X className=\"w-3 h-3 text-gray-400\" />\n                    </button>\n                  </div>\n                );\n              })}\n            </div>\n          </div>\n        ) : (\n          <div className=\"p-6 text-center\">\n            <Activity className=\"w-8 h-8 text-gray-300 mx-auto mb-2\" />\n            <p className=\"text-sm text-gray-500 mb-4\">No stocks in watchlist</p>\n            <p className=\"text-xs text-gray-400\">Search and add stocks to start tracking</p>\n          </div>\n        )}\n        \n        {/* Popular Stocks */}\n        <div className=\"p-4 border-t border-gray-50\">\n          <h3 className=\"text-sm font-medium text-gray-700 mb-3\">Popular</h3>\n          <div className=\"space-y-1\">\n            {POPULAR_STOCKS.slice(0, 6).map((stock) => (\n              <button\n                key={stock.symbol}\n                onClick={() => handleAddSymbol(stock.symbol)}\n                disabled={symbolsList.includes(stock.symbol)}\n                className=\"w-full p-2 text-left rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors\"\n              >\n                <div className=\"flex items-center justify-between\">\n                  <div>\n                    <div className=\"font-medium text-sm text-gray-900\">{stock.symbol}</div>\n                    <div className=\"text-xs text-gray-500\">{stock.name}</div>\n                  </div>\n                  <Plus className=\"w-3 h-3 text-gray-400\" />\n                </div>\n              </button>\n            ))}\n          </div>\n        </div>\n      </div>\n\n      {/* Status Bar */}\n      <div className=\"p-4 border-t border-gray-50 bg-gray-50\">\n        <div className=\"flex items-center justify-between text-xs\">\n          <div className=\"flex items-center gap-2\">\n            <Circle \n              className={`w-2 h-2 ${\n                connected ? 'text-green-500 fill-green-500' : 'text-gray-400 fill-gray-400'\n              }`} \n            />\n            <span className=\"text-gray-600\">\n              {connected ? 'Real-time data' : 'Connecting...'}\n            </span>\n          </div>\n          <span className=\"text-gray-400\">{stockQuotes.length} stocks</span>\n        </div>\n      </div>\n    </div>\n  );\n}