'use client';

import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { Search, Plus, X } from 'lucide-react';
import { useStockSearch } from '@/hooks/useRealStockData';

const POPULAR_STOCKS = [
  'AAPL', 'MSFT', 'GOOGL', 'AMZN', 'META', 'TSLA', 'NVDA', 'SPY'
];

interface CleanStockSelectorProps {
  symbols: string;
  onSymbolsChange: (symbols: string) => void;
  onFetch: () => void;
  loading: boolean;
}

export default function CleanStockSelector({
  symbols,
  onSymbolsChange,
  onFetch,
  loading,
}: CleanStockSelectorProps) {
  const [inputValue, setInputValue] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const { results, search } = useStockSearch();

  const symbolsList = symbols.split(',').map(s => s.trim()).filter(Boolean);

  useEffect(() => {
    if (inputValue.length > 0) {
      search(inputValue);
      setShowSuggestions(true);
    } else {
      setShowSuggestions(false);
    }
  }, [inputValue, search]);

  const handleAddSymbol = (symbol: string) => {
    if (!symbolsList.includes(symbol.toUpperCase())) {
      const newSymbols = [...symbolsList, symbol.toUpperCase()].join(',');
      onSymbolsChange(newSymbols);
      onFetch();
    }
    setInputValue('');
    setShowSuggestions(false);
  };

  const handleRemoveSymbol = (symbol: string) => {
    const newSymbols = symbolsList.filter(s => s !== symbol).join(',');
    onSymbolsChange(newSymbols);
    onFetch();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && inputValue.trim()) {
      handleAddSymbol(inputValue.trim());
    } else if (e.key === 'Escape') {
      setShowSuggestions(false);
    }
  };

  return (
    <div className="space-y-3">
      {/* Search Input */}
      <div className="relative">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            type="text"
            placeholder="Search stocks (e.g., AAPL, MSFT)"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            className="pl-10 border-gray-200 focus:border-blue-500 focus:ring-blue-500"
            onFocus={() => setShowSuggestions(inputValue.length > 0)}
            onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
          />
        </div>

        {/* Search Results Dropdown */}
        {showSuggestions && (
          <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-md shadow-lg z-50 max-h-60 overflow-y-auto">
            {results.length > 0 ? (
              results.map((stock) => (
                <button
                  key={stock.symbol}
                  onClick={() => handleAddSymbol(stock.symbol)}
                  className="w-full px-3 py-2 text-left hover:bg-gray-50 flex items-center justify-between"
                >
                  <div>
                    <div className="font-semibold text-sm">{stock.symbol}</div>
                    <div className="text-xs text-gray-500">{stock.name}</div>
                  </div>
                  <Plus className="h-4 w-4 text-gray-400" />
                </button>
              ))
            ) : (
              <div className="px-3 py-2 text-sm text-gray-500">No results found</div>
            )}
          </div>
        )}
      </div>

      {/* Selected Stocks */}
      {symbolsList.length > 0 && (
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">Tracking</label>
          <div className="flex flex-wrap gap-2">
            {symbolsList.map((symbol) => (
              <Badge
                key={symbol}
                variant="secondary"
                className="flex items-center gap-1 bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100"
              >
                {symbol}
                <button
                  onClick={() => handleRemoveSymbol(symbol)}
                  className="ml-1 hover:text-blue-900"
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            ))}
          </div>
        </div>
      )}

      {/* Popular Stocks */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-gray-700">Popular Stocks</label>
        <div className="grid grid-cols-2 gap-2">
          {POPULAR_STOCKS.map((symbol) => (
            <button
              key={symbol}
              onClick={() => handleAddSymbol(symbol)}
              disabled={symbolsList.includes(symbol)}
              className="text-left p-2 text-sm border border-gray-200 rounded-md hover:border-blue-300 hover:bg-blue-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <div className="font-semibold text-gray-900">{symbol}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Refresh Button */}
      <Button 
        onClick={onFetch}
        disabled={loading || symbolsList.length === 0}
        className="w-full bg-blue-600 hover:bg-blue-700 text-white"
      >
        {loading ? (
          <>
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
            Updating...
          </>
        ) : (
          'Refresh Data'
        )}
      </Button>
    </div>
  );
}