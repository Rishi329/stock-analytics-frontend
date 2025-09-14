'use client';

import { useState, useEffect, useRef } from 'react';
import { SearchIcon, TrendingUpIcon, StarIcon, XIcon } from 'lucide-react';

interface StockSymbol {
  symbol: string;
  name: string;
  sector?: string;
  price?: number;
  change?: number;
  changePercent?: number;
}

interface StockSearchSelectorProps {
  onSymbolSelect: (symbol: string) => void;
  currentSymbol?: string;
  placeholder?: string;
  showFavorites?: boolean;
}

// Popular stock symbols for quick access
const popularSymbols: StockSymbol[] = [
  { symbol: 'AAPL', name: 'Apple Inc.', sector: 'Technology' },
  { symbol: 'GOOGL', name: 'Alphabet Inc.', sector: 'Technology' },
  { symbol: 'MSFT', name: 'Microsoft Corp.', sector: 'Technology' },
  { symbol: 'TSLA', name: 'Tesla Inc.', sector: 'Automotive' },
  { symbol: 'NVDA', name: 'NVIDIA Corp.', sector: 'Technology' },
  { symbol: 'AMZN', name: 'Amazon.com Inc.', sector: 'E-commerce' },
  { symbol: 'META', name: 'Meta Platforms Inc.', sector: 'Technology' },
  { symbol: 'BRK.B', name: 'Berkshire Hathaway', sector: 'Conglomerate' },
  { symbol: 'JPM', name: 'JPMorgan Chase', sector: 'Banking' },
  { symbol: 'JNJ', name: 'Johnson & Johnson', sector: 'Healthcare' },
  { symbol: 'V', name: 'Visa Inc.', sector: 'Financial Services' },
  { symbol: 'PG', name: 'Procter & Gamble', sector: 'Consumer Goods' },
  { symbol: 'UNH', name: 'UnitedHealth Group', sector: 'Healthcare' },
  { symbol: 'HD', name: 'Home Depot', sector: 'Retail' },
  { symbol: 'MA', name: 'Mastercard Inc.', sector: 'Financial Services' },
  { symbol: 'BAC', name: 'Bank of America', sector: 'Banking' },
  { symbol: 'XOM', name: 'Exxon Mobil', sector: 'Energy' },
  { symbol: 'DIS', name: 'Walt Disney Co.', sector: 'Entertainment' },
  { symbol: 'ADBE', name: 'Adobe Inc.', sector: 'Technology' },
  { symbol: 'NFLX', name: 'Netflix Inc.', sector: 'Entertainment' }
];

export default function StockSearchSelector({
  onSymbolSelect,
  currentSymbol,
  placeholder = "Search stocks...",
  showFavorites = true
}: StockSearchSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredSymbols, setFilteredSymbols] = useState<StockSymbol[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [recentSymbols, setRecentSymbols] = useState<string[]>([]);
  
  const searchRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Load favorites and recent symbols from localStorage
  useEffect(() => {
    const savedFavorites = localStorage.getItem('stockFavorites');
    const savedRecent = localStorage.getItem('recentStocks');
    
    if (savedFavorites) {
      setFavorites(JSON.parse(savedFavorites));
    }
    
    if (savedRecent) {
      setRecentSymbols(JSON.parse(savedRecent));
    }
  }, []);

  // Filter symbols based on search query
  useEffect(() => {
    if (!searchQuery.trim()) {
      setFilteredSymbols(popularSymbols.slice(0, 10));
      return;
    }

    const query = searchQuery.toLowerCase();
    const filtered = popularSymbols.filter(stock =>
      stock.symbol.toLowerCase().includes(query) ||
      stock.name.toLowerCase().includes(query) ||
      stock.sector?.toLowerCase().includes(query)
    );

    // Add exact symbol match if not in popular list
    if (!filtered.some(stock => stock.symbol.toUpperCase() === searchQuery.toUpperCase())) {
      const exactMatch: StockSymbol = {
        symbol: searchQuery.toUpperCase(),
        name: `${searchQuery.toUpperCase()} Stock`,
        sector: 'Unknown'
      };
      filtered.unshift(exactMatch);
    }

    setFilteredSymbols(filtered.slice(0, 15));
  }, [searchQuery]);

  // Handle symbol selection
  const handleSymbolSelect = (symbol: string) => {
    onSymbolSelect(symbol);
    setIsOpen(false);
    setSearchQuery('');
    
    // Add to recent symbols
    const updatedRecent = [symbol, ...recentSymbols.filter(s => s !== symbol)].slice(0, 10);
    setRecentSymbols(updatedRecent);
    localStorage.setItem('recentStocks', JSON.stringify(updatedRecent));
  };

  // Toggle favorite
  const toggleFavorite = (symbol: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updatedFavorites = favorites.includes(symbol)
      ? favorites.filter(s => s !== symbol)
      : [...favorites, symbol];
    
    setFavorites(updatedFavorites);
    localStorage.setItem('stockFavorites', JSON.stringify(updatedFavorites));
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Handle keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && filteredSymbols.length > 0) {
      handleSymbolSelect(filteredSymbols[0].symbol);
    } else if (e.key === 'Escape') {
      setIsOpen(false);
      inputRef.current?.blur();
    }
  };

  const getFavoriteSymbols = () => {
    return popularSymbols.filter(stock => favorites.includes(stock.symbol));
  };

  const getRecentSymbols = () => {
    return recentSymbols.map(symbol => {
      const found = popularSymbols.find(stock => stock.symbol === symbol);
      return found || { symbol, name: `${symbol} Stock`, sector: 'Unknown' };
    });
  };

  return (
    <div ref={searchRef} className="relative w-full max-w-md">
      {/* Search Input */}
      <div className="relative">
        <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          ref={inputRef}
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="w-full pl-10 pr-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
        />
        {currentSymbol && (
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
            <span className="text-xs bg-blue-600 text-white px-2 py-1 rounded">
              {currentSymbol}
            </span>
          </div>
        )}
      </div>

      {/* Dropdown */}
      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-gray-800 border border-gray-700 rounded-lg shadow-lg z-50 max-h-96 overflow-hidden">
          
          {/* Quick Actions */}
          {!searchQuery && (
            <>
              {/* Favorites */}
              {showFavorites && favorites.length > 0 && (
                <div className="p-3 border-b border-gray-700">
                  <h4 className="text-sm font-medium text-gray-300 mb-2 flex items-center">
                    <StarIcon className="w-4 h-4 mr-1 text-yellow-500" />
                    Favorites
                  </h4>
                  <div className="flex flex-wrap gap-1">
                    {getFavoriteSymbols().slice(0, 6).map((stock) => (
                      <button
                        key={stock.symbol}
                        onClick={() => handleSymbolSelect(stock.symbol)}
                        className="px-2 py-1 bg-gray-700 hover:bg-gray-600 rounded text-xs text-white transition-colors"
                      >
                        {stock.symbol}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Recent */}
              {recentSymbols.length > 0 && (
                <div className="p-3 border-b border-gray-700">
                  <h4 className="text-sm font-medium text-gray-300 mb-2 flex items-center">
                    <TrendingUpIcon className="w-4 h-4 mr-1" />
                    Recent
                  </h4>
                  <div className="flex flex-wrap gap-1">
                    {getRecentSymbols().slice(0, 6).map((stock) => (
                      <button
                        key={stock.symbol}
                        onClick={() => handleSymbolSelect(stock.symbol)}
                        className="px-2 py-1 bg-gray-700 hover:bg-gray-600 rounded text-xs text-white transition-colors"
                      >
                        {stock.symbol}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Popular Stocks Header */}
              <div className="p-3 border-b border-gray-700">
                <h4 className="text-sm font-medium text-gray-300">Popular Stocks</h4>
              </div>
            </>
          )}

          {/* Search Results */}
          <div className="max-h-64 overflow-y-auto">
            {filteredSymbols.length > 0 ? (
              filteredSymbols.map((stock) => (
                <button
                  key={stock.symbol}
                  onClick={() => handleSymbolSelect(stock.symbol)}
                  className="w-full px-4 py-3 text-left hover:bg-gray-700 transition-colors border-b border-gray-700 last:border-b-0"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        <span className="font-medium text-white">{stock.symbol}</span>
                        {stock.sector && (
                          <span className="text-xs bg-gray-600 text-gray-300 px-2 py-1 rounded">
                            {stock.sector}
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-400 mt-1">{stock.name}</p>
                      {stock.price && (
                        <div className="flex items-center space-x-2 mt-1">
                          <span className="text-sm text-white">${stock.price.toFixed(2)}</span>
                          {stock.changePercent && (
                            <span className={`text-xs ${stock.changePercent >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                              {stock.changePercent >= 0 ? '+' : ''}{stock.changePercent.toFixed(2)}%
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                    <div
                      onClick={(e) => toggleFavorite(stock.symbol, e)}
                      className="p-1 hover:bg-gray-600 rounded transition-colors cursor-pointer"
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          toggleFavorite(stock.symbol, e);
                        }
                      }}
                    >
                      <StarIcon 
                        className={`w-4 h-4 ${
                          favorites.includes(stock.symbol) 
                            ? 'text-yellow-500 fill-current' 
                            : 'text-gray-400'
                        }`} 
                      />
                    </div>
                  </div>
                </button>
              ))
            ) : (
              <div className="p-4 text-center text-gray-400">
                <p>No stocks found</p>
                <p className="text-xs mt-1">Try searching for a different symbol or company name</p>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="p-3 border-t border-gray-700 bg-gray-900">
            <p className="text-xs text-gray-500 text-center">
              Search by symbol, company name, or sector
            </p>
          </div>
        </div>
      )}
    </div>
  );
}