'use client';

import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Search, ArrowRight, Loader2 } from 'lucide-react';

const TIME_RANGES = [
  { value: '1D', label: '1 Day' },
  { value: '1W', label: '1 Week' },
  { value: '1M', label: '1 Month' },
  { value: '3M', label: '3 Months' },
  { value: '1Y', label: '1 Year' },
  { value: 'YTD', label: 'Year to Date' },
];

const POPULAR_STOCKS = [
  { symbol: 'AAPL', name: 'Apple Inc.' },
  { symbol: 'MSFT', name: 'Microsoft' },
  { symbol: 'GOOGL', name: 'Alphabet' },
  { symbol: 'AMZN', name: 'Amazon' },
  { symbol: 'META', name: 'Meta Platforms' },
  { symbol: 'TSLA', name: 'Tesla' },
  { symbol: 'NVDA', name: 'NVIDIA' },
  { symbol: 'JPM', name: 'JPMorgan Chase' },
];

interface StockSelectorProps {
  symbols: string;
  timeRange: string;
  onSymbolsChange: (symbols: string) => void;
  onTimeRangeChange: (range: string) => void;
  onFetch: () => void;
  loading: boolean;
}

export default function StockSelector({
  symbols,
  timeRange,
  onSymbolsChange,
  onTimeRangeChange,
  onFetch,
  loading,
}: StockSelectorProps) {
  const [inputValue, setInputValue] = useState(symbols);
  const [isFocused, setIsFocused] = useState(false);

  // Update local state when prop changes
  useEffect(() => {
    setInputValue(symbols);
  }, [symbols]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSymbolsChange(inputValue);
    onFetch();
  };

  const handleAddStock = (symbol: string) => {
    const currentSymbols = inputValue ? inputValue.split(',').map(s => s.trim()) : [];
    if (!currentSymbols.includes(symbol)) {
      const newSymbols = [...currentSymbols, symbol].join(',');
      setInputValue(newSymbols);
      onSymbolsChange(newSymbols);
    }
  };

  const handleRemoveStock = (symbolToRemove: string) => {
    const currentSymbols = inputValue.split(',').map(s => s.trim());
    const newSymbols = currentSymbols.filter(s => s !== symbolToRemove).join(',');
    setInputValue(newSymbols);
    onSymbolsChange(newSymbols);
  };

  const selectedSymbols = inputValue ? inputValue.split(',').filter(Boolean) : [];

  return (
    <Card className="bg-card/50 backdrop-blur-sm border-border/50">
      <CardHeader>
        <CardTitle className="text-lg font-semibold">Stock Analysis</CardTitle>
        <CardDescription>Add stocks to compare and analyze their performance</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="symbols">Stock Symbols</Label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="symbols"
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value.toUpperCase())}
                onFocus={() => setIsFocused(true)}
                onBlur={() => setTimeout(() => setIsFocused(false), 200)}
                className="pl-9"
                placeholder="e.g., AAPL, MSFT, GOOGL"
                disabled={loading}
              />
            </div>
            {selectedSymbols.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {selectedSymbols.map((symbol) => (
                  <div
                    key={symbol}
                    className="inline-flex items-center bg-primary/10 text-primary text-sm px-2.5 py-1 rounded-full"
                  >
                    {symbol}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        handleRemoveStock(symbol);
                      }}
                      className="ml-1.5 text-muted-foreground hover:text-foreground"
                      disabled={loading}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="timeRange">Time Range</Label>
              <Select
                value={timeRange}
                onValueChange={onTimeRangeChange}
                disabled={loading}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select time range" />
                </SelectTrigger>
                <SelectContent>
                  {TIME_RANGES.map((range) => (
                    <SelectItem key={range.value} value={range.value}>
                      {range.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-end">
              <Button 
                type="submit" 
                className="w-full"
                disabled={loading || !inputValue.trim()}
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Loading...
                  </>
                ) : (
                  <>
                    Update Chart
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </>
                )}
              </Button>
            </div>
          </div>
        </form>

        <div className="mt-6">
          <h3 className="text-sm font-medium mb-3">Popular Stocks</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
            {POPULAR_STOCKS.map((stock) => (
              <button
                key={stock.symbol}
                type="button"
                onClick={() => handleAddStock(stock.symbol)}
                disabled={loading || selectedSymbols.includes(stock.symbol)}
                className={`text-left p-2 rounded-lg text-sm transition-colors ${
                  selectedSymbols.includes(stock.symbol)
                    ? 'bg-primary/10 text-primary cursor-not-allowed'
                    : 'hover:bg-accent hover:text-accent-foreground'
                }`}
              >
                <div className="font-medium">{stock.symbol}</div>
                <div className="text-xs text-muted-foreground truncate">{stock.name}</div>
              </button>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}