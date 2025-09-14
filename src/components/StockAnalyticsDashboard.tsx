'use client';

import { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-hot-toast';
import Navbar from './Navbar';
import TradingViewChart from './TradingViewChart';
import StockSearchSelector from './StockSearchSelector';
import YFinanceAPITester from './YFinanceAPITester';
import EnhancedStockCard from './EnhancedStockCard';
import { dataSourceService, DataSource, StockQuote } from '@/services/dataSourceService';
import { 
  TrendingUpIcon, 
  TrendingDownIcon, 
  DollarSignIcon, 
  BarChart3Icon,
  RefreshCwIcon,
  PlusIcon,
  XIcon,
  ActivityIcon
} from 'lucide-react';

interface WatchlistItem extends StockQuote {
  id: string;
}

interface StockAnalyticsDashboardProps {
  onLogout: () => void;
  user?: any; // Firebase user object
}

export default function StockAnalyticsDashboard({ onLogout, user }: StockAnalyticsDashboardProps) {
  const [currentSymbol, setCurrentSymbol] = useState('AAPL');
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([]);
  const [currentQuote, setCurrentQuote] = useState<StockQuote | null>(null);
  const [isLoadingQuote, setIsLoadingQuote] = useState(false);
  const [showAddToWatchlist, setShowAddToWatchlist] = useState(false);
  const [newWatchlistSymbol, setNewWatchlistSymbol] = useState('');
  const [activeTab, setActiveTab] = useState<'chart' | 'api-test'>('chart');

  // Load watchlist from localStorage
  useEffect(() => {
    const savedWatchlist = localStorage.getItem('stockWatchlist');
    if (savedWatchlist) {
      setWatchlist(JSON.parse(savedWatchlist));
    } else {
      // Default watchlist
      const defaultSymbols = ['AAPL', 'GOOGL', 'MSFT', 'TSLA', 'NVDA'];
      loadWatchlistQuotes(defaultSymbols);
    }
  }, []);

  // Fetch current symbol quote
  const fetchCurrentQuote = useCallback(async (symbol: string) => {
    setIsLoadingQuote(true);
    try {
      const quote = await dataSourceService.getQuote(symbol);
      setCurrentQuote(quote);
    } catch (error) {
      console.error('Error fetching quote:', error);
      toast.error(`Failed to fetch quote for ${symbol}`);
    } finally {
      setIsLoadingQuote(false);
    }
  }, []);

  // Load quotes for watchlist symbols
  const loadWatchlistQuotes = async (symbols: string[]) => {
    try {
      const quotes = await Promise.allSettled(
        symbols.map(symbol => dataSourceService.getQuote(symbol))
      );

      const validQuotes: WatchlistItem[] = quotes
        .map((result, index) => {
          if (result.status === 'fulfilled') {
            return {
              ...result.value,
              id: `${result.value.symbol}-${Date.now()}-${index}`
            };
          }
          return null;
        })
        .filter((quote): quote is WatchlistItem => quote !== null);

      setWatchlist(validQuotes);
      localStorage.setItem('stockWatchlist', JSON.stringify(validQuotes));
    } catch (error) {
      console.error('Error loading watchlist:', error);
      toast.error('Failed to load watchlist');
    }
  };

  // Refresh watchlist
  const refreshWatchlist = () => {
    const symbols = watchlist.map(item => item.symbol);
    loadWatchlistQuotes(symbols);
    toast.success('Watchlist refreshed');
  };

  // Add symbol to watchlist
  const addToWatchlist = async (symbol: string) => {
    if (watchlist.some(item => item.symbol === symbol.toUpperCase())) {
      toast.error('Symbol already in watchlist');
      return;
    }

    try {
      const quote = await dataSourceService.getQuote(symbol);
      const newItem: WatchlistItem = {
        ...quote,
        id: `${quote.symbol}-${Date.now()}`
      };

      const updatedWatchlist = [...watchlist, newItem];
      setWatchlist(updatedWatchlist);
      localStorage.setItem('stockWatchlist', JSON.stringify(updatedWatchlist));
      toast.success(`${symbol.toUpperCase()} added to watchlist`);
      setShowAddToWatchlist(false);
      setNewWatchlistSymbol('');
    } catch (error) {
      console.error('Error adding to watchlist:', error);
      toast.error(`Failed to add ${symbol} to watchlist`);
    }
  };

  // Remove from watchlist
  const removeFromWatchlist = (id: string) => {
    const updatedWatchlist = watchlist.filter(item => item.id !== id);
    setWatchlist(updatedWatchlist);
    localStorage.setItem('stockWatchlist', JSON.stringify(updatedWatchlist));
    toast.success('Removed from watchlist');
  };

  // Handle symbol selection
  const handleSymbolSelect = (symbol: string) => {
    setCurrentSymbol(symbol.toUpperCase());
    fetchCurrentQuote(symbol.toUpperCase());
  };

  // Handle data source change
  const handleDataSourceChange = (source: DataSource) => {
    toast.success(`Switched to ${source} data source`);
    if (currentSymbol) {
      fetchCurrentQuote(currentSymbol);
    }
    refreshWatchlist();
  };

  // Load initial quote
  useEffect(() => {
    if (currentSymbol) {
      fetchCurrentQuote(currentSymbol);
    }
  }, [currentSymbol, fetchCurrentQuote]);

  // Format price change
  const formatPriceChange = (change: number, changePercent: number) => {
    const isPositive = change >= 0;
    const icon = isPositive ? TrendingUpIcon : TrendingDownIcon;
    const color = isPositive ? 'text-green-500' : 'text-red-500';
    const IconComponent = icon;

    return (
      <div className={`flex items-center space-x-1 ${color}`}>
        <IconComponent className="w-4 h-4" />
        <span className="font-medium">
          {isPositive ? '+' : ''}${Math.abs(change).toFixed(2)}
        </span>
        <span className="text-sm">
          ({isPositive ? '+' : ''}{changePercent.toFixed(2)}%)
        </span>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Navigation */}
      <Navbar onLogout={onLogout} onDataSourceChange={handleDataSourceChange} user={user} />

      <div className="flex h-[calc(100vh-4rem)]">
        {/* Sidebar - Watchlist */}
        <div className="w-80 bg-gray-800 border-r border-gray-700 flex flex-col">
          {/* Watchlist Header */}
          <div className="p-4 border-b border-gray-700">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold flex items-center">
                <ActivityIcon className="w-5 h-5 mr-2" />
                Watchlist
              </h2>
              <div className="flex space-x-2">
                <button
                  onClick={() => setShowAddToWatchlist(true)}
                  className="p-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
                  title="Add Symbol"
                >
                  <PlusIcon className="w-4 h-4" />
                </button>
                <button
                  onClick={refreshWatchlist}
                  className="p-2 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors"
                  title="Refresh Watchlist"
                >
                  <RefreshCwIcon className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Add Symbol Form */}
            {showAddToWatchlist && (
              <div className="mb-4 p-3 bg-gray-700 rounded-lg">
                <div className="flex space-x-2">
                  <input
                    type="text"
                    value={newWatchlistSymbol}
                    onChange={(e) => setNewWatchlistSymbol(e.target.value.toUpperCase())}
                    placeholder="Enter symbol"
                    className="flex-1 px-3 py-2 bg-gray-600 border border-gray-500 rounded text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && newWatchlistSymbol.trim()) {
                        addToWatchlist(newWatchlistSymbol.trim());
                      } else if (e.key === 'Escape') {
                        setShowAddToWatchlist(false);
                        setNewWatchlistSymbol('');
                      }
                    }}
                  />
                  <button
                    onClick={() => {
                      if (newWatchlistSymbol.trim()) {
                        addToWatchlist(newWatchlistSymbol.trim());
                      }
                    }}
                    className="px-3 py-2 bg-blue-600 hover:bg-blue-700 rounded transition-colors"
                  >
                    Add
                  </button>
                  <button
                    onClick={() => {
                      setShowAddToWatchlist(false);
                      setNewWatchlistSymbol('');
                    }}
                    className="px-3 py-2 bg-gray-600 hover:bg-gray-500 rounded transition-colors"
                  >
                    <XIcon className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Watchlist Items */}
          <div className="flex-1 overflow-y-auto p-2 space-y-3">
            {watchlist.length > 0 ? (
              watchlist.map((item) => (
                <EnhancedStockCard
                  key={item.id}
                  stock={item}
                  isSelected={currentSymbol === item.symbol}
                  onClick={() => handleSymbolSelect(item.symbol)}
                  onRemove={() => removeFromWatchlist(item.id)}
                  showRemoveButton={true}
                />
              ))
            ) : (
              <div className="p-4 text-center text-gray-400">
                <ActivityIcon className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p>No stocks in watchlist</p>
                <p className="text-xs mt-1">Add symbols to start tracking</p>
              </div>
            )}
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 flex flex-col">
          {/* Top Bar */}
          <div className="p-4 bg-gray-800 border-b border-gray-700">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <StockSearchSelector
                  onSymbolSelect={handleSymbolSelect}
                  currentSymbol={currentSymbol}
                  placeholder="Search stocks..."
                />

                {/* Current Stock Info */}
                {currentQuote && (
                  <div className="flex items-center space-x-6 ml-6">
                    <div>
                      <div className="text-2xl font-bold text-white">
                        ${currentQuote.price?.toFixed(2) ?? '0.00'}
                      </div>
                      {formatPriceChange(currentQuote.change || 0, currentQuote.changePercent || 0)}
                    </div>

                    {currentQuote.volume > 0 && (
                      <div className="text-center">
                        <div className="text-sm text-gray-400">Volume</div>
                        <div className="font-medium text-white">
                          {(currentQuote.volume || 0).toLocaleString()}
                        </div>
                        {currentQuote.avgVolume && (
                          <div className="text-xs text-gray-500">
                            Avg: {(currentQuote.avgVolume || 0).toLocaleString()}
                          </div>
                        )}
                      </div>
                    )}

                    {currentQuote.marketCap && (
                      <div className="text-center">
                        <div className="text-sm text-gray-400">Market Cap</div>
                        <div className="font-medium text-white">
                          ${(currentQuote.marketCap / 1000000000).toFixed(1)}B
                        </div>
                      </div>
                    )}

                    {(currentQuote.high52Week || currentQuote.low52Week) && (
                      <div className="text-center">
                        <div className="text-sm text-gray-400">52W Range</div>
                        <div className="font-medium text-white text-xs">
                          {currentQuote.low52Week ? `$${currentQuote.low52Week.toFixed(2)}` : 'N/A'} - {currentQuote.high52Week ? `$${currentQuote.high52Week.toFixed(2)}` : 'N/A'}
                        </div>
                        {currentQuote.high52Week && currentQuote.low52Week && (
                          <div className="text-xs text-gray-500">
                            {(((currentQuote.price - currentQuote.low52Week) / (currentQuote.high52Week - currentQuote.low52Week)) * 100).toFixed(0)}% of range
                          </div>
                        )}
                      </div>
                    )}

                    {currentQuote.pe && (
                      <div className="text-center">
                        <div className="text-sm text-gray-400">P/E Ratio</div>
                        <div className="font-medium text-white">
                          {currentQuote.pe.toFixed(2)}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => currentSymbol && addToWatchlist(currentSymbol)}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors flex items-center space-x-2"
                >
                  <PlusIcon className="w-4 h-4" />
                  <span>Add to Watchlist</span>
                </button>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="px-4 bg-gray-800 border-b border-gray-700">
            <nav className="flex space-x-8">
              <button
                onClick={() => setActiveTab('chart')}
                className={`py-3 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === 'chart'
                    ? 'border-blue-500 text-blue-400'
                    : 'border-transparent text-gray-400 hover:text-gray-300'
                }`}
              >
                Trading Chart
              </button>
              <button
                onClick={() => setActiveTab('api-test')}
                className={`py-3 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === 'api-test'
                    ? 'border-blue-500 text-blue-400'
                    : 'border-transparent text-gray-400 hover:text-gray-300'
                }`}
              >
                API Testing
              </button>
            </nav>
          </div>

          {/* Content Area */}
          <div className="flex-1 p-4">
            {activeTab === 'chart' ? (
              currentSymbol ? (
                <TradingViewChart
                  symbol={currentSymbol}
                  initialHeight={600}
                  onSymbolChange={handleSymbolSelect}
                />
              ) : (
                <div className="h-full flex items-center justify-center bg-gray-800 rounded-lg">
                  <div className="text-center">
                    <BarChart3Icon className="w-16 h-16 mx-auto mb-4 text-gray-600" />
                    <h3 className="text-xl font-semibold text-gray-400 mb-2">
                      Select a Stock to View Chart
                    </h3>
                    <p className="text-gray-500">
                      Use the search bar above or click on a symbol from your watchlist
                    </p>
                  </div>
                </div>
              )
            ) : (
              <YFinanceAPITester />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}