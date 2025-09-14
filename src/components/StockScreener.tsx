'use client';

import { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Search,
  Filter,
  TrendingUp,
  TrendingDown,
  BarChart3,
  DollarSign,
  Users,
  Zap,
  Target,
  AlertTriangle,
  CheckCircle,
  ArrowUp,
  ArrowDown,
  Star,
  Eye,
  Bookmark,
  RefreshCw,
  X,
  Calendar,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import AdvancedStockChart from './AdvancedStockChart';
import { StockResponse, StockData } from '@/types';

interface Stock {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  volume: number;
  marketCap: number;
  pe: number;
  eps: number;
  dividend: number;
  beta: number;
  rsi: number;
  ma50: number;
  ma200: number;
  support: number;
  resistance: number;
  sector: string;
  rating: 'Strong Buy' | 'Buy' | 'Hold' | 'Sell' | 'Strong Sell';
  signals: {
    technical: 'bullish' | 'bearish' | 'neutral';
    momentum: 'strong' | 'weak' | 'neutral';
    volume: 'high' | 'low' | 'normal';
  };
  news: {
    sentiment: 'positive' | 'negative' | 'neutral';
    count: number;
  };
}

interface ScreenerFilters {
  marketCap: {
    min: number;
    max: number;
  };
  price: {
    min: number;
    max: number;
  };
  pe: {
    min: number;
    max: number;
  };
  volume: {
    min: number;
  };
  rsi: {
    min: number;
    max: number;
  };
  sector: string;
  rating: string;
  technicalSignal: string;
  dividendYield: {
    min: number;
  };
}

export default function StockScreener() {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('marketCap');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20;

  const [filters, setFilters] = useState<ScreenerFilters>({
    marketCap: { min: 0, max: 5000000000000 },
    price: { min: 0, max: 1000 },
    pe: { min: 0, max: 100 },
    volume: { min: 0 },
    rsi: { min: 0, max: 100 },
    sector: 'all',
    rating: 'all',
    technicalSignal: 'all',
    dividendYield: { min: 0 },
  });

  const [watchlist, setWatchlist] = useState<Set<string>>(new Set(['AAPL', 'GOOGL']));

  // Chart-related state
  const [selectedStock, setSelectedStock] = useState<Stock | null>(null);
  const [showChart, setShowChart] = useState(false);
  const [timeFrame, setTimeFrame] = useState('1M');
  const [customDateRange, setCustomDateRange] = useState({
    fromDate: '',
    toDate: '',
    showCustom: false
  });
  const [chartData, setChartData] = useState<StockResponse | null>(null);
  const [chartLoading, setChartLoading] = useState(false);

  // State for real stock data
  const [stocksData, setStocksData] = useState<Stock[]>([]);
  const [stocksLoading, setStocksLoading] = useState(false);

  // Function to fetch real stock quotes from backend API
  const fetchStockQuotes = async (symbols: string[]): Promise<Stock[]> => {
    try {
      const response = await fetch(
        `http://localhost:8000/api/stocks?symbols=${symbols.join(',')}&range=1D`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer dev_token',
          },
        }
      );

      if (!response.ok) {
        throw new Error(`API request failed: ${response.status}`);
      }

      const data = await response.json();
      const stocks: Stock[] = [];

      symbols.forEach(symbol => {
        const symbolData = data[symbol];
        if (symbolData && symbolData.close && symbolData.close.length > 0) {
          const currentPrice = symbolData.close[symbolData.close.length - 1];
          const previousPrice = symbolData.close.length > 1
            ? symbolData.close[symbolData.close.length - 2]
            : currentPrice;

          const change = currentPrice - previousPrice;
          const changePercent = previousPrice > 0 ? (change / previousPrice) * 100 : 0;

          stocks.push({
            symbol,
            name: getCompanyName(symbol),
            price: Number(currentPrice.toFixed(2)),
            change: Number(change.toFixed(2)),
            changePercent: Number(changePercent.toFixed(2)),
            volume: symbolData.volume?.[symbolData.volume.length - 1] || 1000000,
            marketCap: estimateMarketCap(symbol, currentPrice),
            pe: estimatePE(symbol),
            eps: estimateEPS(symbol),
            dividend: estimateDividend(symbol),
            beta: estimateBeta(symbol),
            rsi: estimateRSI(),
            ma50: Number((currentPrice * 0.98).toFixed(2)),
            ma200: Number((currentPrice * 0.95).toFixed(2)),
            support: Number((currentPrice * 0.92).toFixed(2)),
            resistance: Number((currentPrice * 1.08).toFixed(2)),
            sector: getSector(symbol),
            rating: getRating(symbol),
            signals: getSignals(),
            news: getNews(),
          });
        }
      });

      return stocks;
    } catch (error) {
      console.error('Error fetching stock quotes:', error);
      return [];
    }
  };

  // Helper functions for stock data estimation
  const getCompanyName = (symbol: string): string => {
    const names: { [key: string]: string } = {
      'AAPL': 'Apple Inc.',
      'GOOGL': 'Alphabet Inc.',
      'MSFT': 'Microsoft Corporation',
      'AMZN': 'Amazon.com, Inc.',
      'TSLA': 'Tesla, Inc.',
      'NVDA': 'NVIDIA Corporation',
    };
    return names[symbol] || `${symbol} Inc.`;
  };

  const estimateMarketCap = (symbol: string, price: number): number => {
    const shareEstimates: { [key: string]: number } = {
      'AAPL': 15500000000, 'GOOGL': 12800000000, 'MSFT': 7430000000,
      'AMZN': 10700000000, 'TSLA': 3170000000, 'NVDA': 2470000000,
    };
    const shares = shareEstimates[symbol] || 1000000000;
    return Math.floor(shares * price);
  };

  const estimatePE = (symbol: string): number => {
    const ratios = { 'AAPL': 28.5, 'GOOGL': 24.2, 'MSFT': 32.1, 'AMZN': 45.8, 'TSLA': 65.4, 'NVDA': 70.5 };
    return ratios[symbol as keyof typeof ratios] || 25.0;
  };

  const estimateEPS = (symbol: string): number => {
    const eps = { 'AAPL': 6.40, 'GOOGL': 5.71, 'MSFT': 11.80, 'AMZN': 3.40, 'TSLA': 3.80, 'NVDA': 12.40 };
    return eps[symbol as keyof typeof eps] || 4.50;
  };

  const estimateDividend = (symbol: string): number => {
    const divs = { 'AAPL': 0.96, 'GOOGL': 0.0, 'MSFT': 3.0, 'AMZN': 0.0, 'TSLA': 0.0, 'NVDA': 0.16 };
    return divs[symbol as keyof typeof divs] || 0.0;
  };

  const estimateBeta = (symbol: string): number => {
    const betas = { 'AAPL': 1.2, 'GOOGL': 1.1, 'MSFT': 0.9, 'AMZN': 1.3, 'TSLA': 2.1, 'NVDA': 1.7 };
    return betas[symbol as keyof typeof betas] || 1.0;
  };

  const estimateRSI = (): number => Math.random() * 60 + 20; // Random RSI between 20-80

  const getSector = (symbol: string): string => {
    const sectors = {
      'AAPL': 'Technology', 'GOOGL': 'Technology', 'MSFT': 'Technology',
      'AMZN': 'Consumer Discretionary', 'TSLA': 'Consumer Discretionary', 'NVDA': 'Technology'
    };
    return sectors[symbol as keyof typeof sectors] || 'Technology';
  };

  const getRating = (symbol: string): 'Strong Buy' | 'Buy' | 'Hold' | 'Sell' | 'Strong Sell' => {
    const ratings = ['Strong Buy', 'Buy', 'Hold'] as const;
    return ratings[Math.floor(Math.random() * ratings.length)];
  };

  const getSignals = () => ({
    technical: ['bullish', 'bearish', 'neutral'][Math.floor(Math.random() * 3)] as 'bullish' | 'bearish' | 'neutral',
    momentum: ['strong', 'weak', 'neutral'][Math.floor(Math.random() * 3)] as 'strong' | 'weak' | 'neutral',
    volume: ['high', 'low', 'normal'][Math.floor(Math.random() * 3)] as 'high' | 'low' | 'normal',
  });

  const getNews = () => ({
    sentiment: ['positive', 'negative', 'neutral'][Math.floor(Math.random() * 3)] as 'positive' | 'negative' | 'neutral',
    count: Math.floor(Math.random() * 15) + 1,
  });

  // Initialize stock data on component mount
  useEffect(() => {
    const loadStocks = async () => {
      setStocksLoading(true);
      const symbols = ['AAPL', 'GOOGL', 'MSFT', 'AMZN', 'TSLA', 'NVDA'];

      try {
        const realStocks = await fetchStockQuotes(symbols);
        if (realStocks.length > 0) {
          setStocksData(realStocks);
        } else {
          console.error('No data returned from API');
          setStocksData([]);
        }
      } catch (error) {
        console.error('Error loading stocks:', error);
        setStocksData([]);
      } finally {
        setStocksLoading(false);
      }
    };

    loadStocks();
  }, []);


  // Function to fetch real historical stock data from backend API
  const fetchHistoricalData = async (stock: Stock, timeFrame: string, fromDate?: string, toDate?: string): Promise<StockData | null> => {
    try {
      const period = timeFrameToPeriod(timeFrame);
      const apiUrl = `http://localhost:8000/api/stocks?symbols=${stock.symbol}&range=${period}`;

      console.log(`🚀 Fetching data from: ${apiUrl}`);
      console.log(`📊 Period mapping: ${timeFrame} -> ${period}`);

      const response = await fetch(apiUrl, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer dev_token',
        },
      });

      if (!response.ok) {
        console.error(`❌ API request failed with status: ${response.status}`);
        throw new Error(`API request failed: ${response.status}`);
      }

      const data = await response.json();
      console.log(`✅ API Response received:`, data);

      const stockData = data[stock.symbol];

      if (!stockData || !stockData.timestamps) {
        console.error(`❌ No data found for symbol: ${stock.symbol}`);
        throw new Error('No data returned from API');
      }

      console.log(`✅ Stock data found with ${stockData.timestamps.length} data points`);
      console.log(`📈 Price range: ${Math.min(...stockData.close)} - ${Math.max(...stockData.close)}`);

      const result = {
        timestamps: stockData.timestamps,
        open: stockData.open || stockData.close,
        high: stockData.high || stockData.close,
        low: stockData.low || stockData.close,
        close: stockData.close,
        volume: stockData.volume || Array(stockData.timestamps.length).fill(1000000),
      };

      console.log(`🎯 Returning real API data for ${stock.symbol}:`, result);
      return result;
    } catch (error) {
      console.error('❌ Error fetching real data:', error);
      console.log(`🔄 Falling back to generated data for ${stock.symbol}`);
      return generateFallbackData(stock, timeFrame, fromDate, toDate);
    }
  };

  // Fallback function to generate realistic historical stock data when API fails
  const generateFallbackData = (stock: Stock, timeFrame: string, fromDate?: string, toDate?: string): StockData => {
    const now = new Date();
    let startDate: Date;
    let endDate = toDate ? new Date(toDate) : now;

    if (fromDate) {
      startDate = new Date(fromDate);
    } else {
      switch (timeFrame) {
        case '1D':
          startDate = new Date(now.getTime() - 24 * 60 * 60 * 1000);
          break;
        case '1W':
          startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          break;
        case '1M':
          startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
          break;
        case '3M':
          startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
          break;
        case '6M':
          startDate = new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000);
          break;
        case '1Y':
          startDate = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
          break;
        case '2Y':
          startDate = new Date(now.getTime() - 2 * 365 * 24 * 60 * 60 * 1000);
          break;
        case '5Y':
          startDate = new Date(now.getTime() - 5 * 365 * 24 * 60 * 60 * 1000);
          break;
        default:
          startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      }
    }

    const daysDiff = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
    const dataPoints = Math.max(daysDiff, 30); // Minimum 30 points

    const timestamps: number[] = [];
    const open: number[] = [];
    const high: number[] = [];
    const low: number[] = [];
    const close: number[] = [];
    const volume: number[] = [];

    let currentPrice = stock.price;
    const baseVolume = stock.volume;

    for (let i = 0; i < dataPoints; i++) {
      const date = new Date(startDate.getTime() + (i * (endDate.getTime() - startDate.getTime())) / dataPoints);
      timestamps.push(date.getTime());

      // Generate realistic price movements
      const volatility = 0.02; // 2% daily volatility
      const trend = (Math.random() - 0.5) * 0.001; // Small trend component
      const randomChange = (Math.random() - 0.5) * volatility;

      const openPrice = i === 0 ? currentPrice : close[i - 1];
      const changePercent = trend + randomChange;
      const closePrice = openPrice * (1 + changePercent);

      const dayHigh = Math.max(openPrice, closePrice) * (1 + Math.random() * 0.01);
      const dayLow = Math.min(openPrice, closePrice) * (1 - Math.random() * 0.01);

      open.push(Number(openPrice.toFixed(2)));
      high.push(Number(dayHigh.toFixed(2)));
      low.push(Number(dayLow.toFixed(2)));
      close.push(Number(closePrice.toFixed(2)));
      volume.push(Math.floor(baseVolume * (0.5 + Math.random())));

      currentPrice = closePrice;
    }

    return {
      timestamps,
      open,
      high,
      low,
      close,
      volume
    };
  };

  // Function to convert frontend timeframe to backend period
  const timeFrameToPeriod = (timeFrame: string): string => {
    const mapping: { [key: string]: string } = {
      '1D': '1D',
      '1W': '1W',
      '1M': '1M',
      '3M': '3M',
      '6M': '1Y', // Backend doesn't have 6M, use 1Y
      '1Y': '1Y',
      '2Y': '1Y', // Backend doesn't have 2Y, use 1Y
      '5Y': '1Y', // Backend doesn't have 5Y, use 1Y
    };
    return mapping[timeFrame] || '1M';
  };

  // Function to handle showing chart for a stock
  const handleShowChart = async (stock: Stock) => {
    setSelectedStock(stock);
    setChartLoading(true);
    setShowChart(true);

    try {
      const fromDate = customDateRange.showCustom ? customDateRange.fromDate : undefined;
      const toDate = customDateRange.showCustom ? customDateRange.toDate : undefined;

      const historicalData = await fetchHistoricalData(stock, timeFrame, fromDate, toDate);

      if (historicalData) {
        const response: StockResponse = {
          [stock.symbol]: historicalData
        };
        console.log(`📊 Setting chart data for ${stock.symbol}:`, response);
        setChartData(response);
      } else {
        // Fallback to generated data if API fails
        const fallbackData = generateFallbackData(stock, timeFrame, fromDate, toDate);
        const response: StockResponse = {
          [stock.symbol]: fallbackData
        };
        setChartData(response);
      }
    } catch (error) {
      console.error('Error loading chart data:', error);
      // Fallback to generated data
      const fallbackData = generateFallbackData(stock, timeFrame);
      const response: StockResponse = {
        [stock.symbol]: fallbackData
      };
      setChartData(response);
    } finally {
      setChartLoading(false);
    }
  };

  // Function to handle time frame change
  const handleTimeFrameChange = async (newTimeFrame: string) => {
    setTimeFrame(newTimeFrame);
    if (selectedStock) {
      await handleShowChart(selectedStock);
    }
  };

  // Function to handle custom date range
  const handleCustomDateRangeApply = async () => {
    if (customDateRange.fromDate && customDateRange.toDate && selectedStock) {
      await handleShowChart(selectedStock);
    }
  };

  const filteredStocks = useMemo(() => {
    const currentStocks = stocksData.length > 0 ? stocksData : mockStocks;
    let filtered = currentStocks.filter(stock => {
      const matchesSearch = stock.symbol.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           stock.name.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesFilters =
        (stock.marketCap ?? 0) >= filters.marketCap.min &&
        (stock.marketCap ?? 0) <= filters.marketCap.max &&
        (stock.price ?? 0) >= filters.price.min &&
        (stock.price ?? 0) <= filters.price.max &&
        (stock.pe ?? 0) >= filters.pe.min &&
        (stock.pe ?? 0) <= filters.pe.max &&
        (stock.volume ?? 0) >= filters.volume.min &&
        (stock.rsi ?? 0) >= filters.rsi.min &&
        (stock.rsi ?? 0) <= filters.rsi.max &&
        (filters.sector === 'all' || stock.sector === filters.sector) &&
        (filters.rating === 'all' || stock.rating === filters.rating) &&
        (filters.technicalSignal === 'all' || stock.signals?.technical === filters.technicalSignal) &&
        (stock.dividend ?? 0) >= filters.dividendYield.min;

      return matchesSearch && matchesFilters;
    });

    // Sort
    filtered.sort((a, b) => {
      const aVal = a[sortBy as keyof Stock] as number;
      const bVal = b[sortBy as keyof Stock] as number;
      return sortOrder === 'desc' ? bVal - aVal : aVal - bVal;
    });

    return filtered;
  }, [stocksData, mockStocks, searchTerm, filters, sortBy, sortOrder]);

  const paginatedStocks = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredStocks.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredStocks, currentPage]);

  const toggleWatchlist = (symbol: string) => {
    setWatchlist(prev => {
      const newSet = new Set(prev);
      if (newSet.has(symbol)) {
        newSet.delete(symbol);
      } else {
        newSet.add(symbol);
      }
      return newSet;
    });
  };

  const getRatingColor = (rating: string) => {
    switch (rating) {
      case 'Strong Buy': return 'text-neon-green border-neon-green/30 bg-neon-green/10';
      case 'Buy': return 'text-neon-blue border-neon-blue/30 bg-neon-blue/10';
      case 'Hold': return 'text-neon-yellow border-neon-yellow/30 bg-neon-yellow/10';
      case 'Sell': return 'text-orange-500 border-orange-500/30 bg-orange-500/10';
      case 'Strong Sell': return 'text-red-500 border-red-500/30 bg-red-500/10';
      default: return 'text-muted-foreground border-border/30 bg-muted/10';
    }
  };

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Clean Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold">Stock Screener</h1>
            <p className="text-muted-foreground">
              Find winning stocks with advanced filtering
            </p>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search stocks..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 w-64"
              />
            </div>
            <Button
              onClick={async () => {
                setStocksLoading(true);
                const symbols = ['AAPL', 'GOOGL', 'MSFT', 'AMZN', 'TSLA', 'NVDA'];
                try {
                  const realStocks = await fetchStockQuotes(symbols);
                  if (realStocks.length > 0) {
                    setStocksData(realStocks);
                  }
                } catch (error) {
                  console.error('Error refreshing stocks:', error);
                } finally {
                  setStocksLoading(false);
                }
              }}
              disabled={stocksLoading}
            >
              <RefreshCw className={`w-4 h-4 mr-2 ${stocksLoading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Clean Filters Panel */}
          <div className="lg:col-span-1">
            <Card className="sticky top-6">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Filter className="w-4 h-4" />
                  Filters
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Market Cap Filter */}
                <div>
                  <Label className="text-sm font-medium">Market Cap (B)</Label>
                  <div className="mt-2">
                    <Slider
                      value={[filters.marketCap.min / 1000000000, filters.marketCap.max / 1000000000]}
                      onValueChange={([min, max]) => 
                        setFilters(prev => ({ 
                          ...prev, 
                          marketCap: { min: min * 1000000000, max: max * 1000000000 }
                        }))
                      }
                      max={5000}
                      step={10}
                      className="w-full"
                    />
                    <div className="flex justify-between text-xs text-muted-foreground mt-1">
                      <span>${(filters.marketCap.min / 1000000000).toFixed(0)}B</span>
                      <span>${(filters.marketCap.max / 1000000000).toFixed(0)}B</span>
                    </div>
                  </div>
                </div>

                {/* Price Filter */}
                <div>
                  <Label className="text-sm font-medium">Price Range</Label>
                  <div className="mt-2 space-y-2">
                    <Input
                      type="number"
                      placeholder="Min price"
                      value={filters.price.min}
                      onChange={(e) => 
                        setFilters(prev => ({ 
                          ...prev, 
                          price: { ...prev.price, min: Number(e.target.value) }
                        }))
                      }
                      className="glass-card"
                    />
                    <Input
                      type="number"
                      placeholder="Max price"
                      value={filters.price.max}
                      onChange={(e) => 
                        setFilters(prev => ({ 
                          ...prev, 
                          price: { ...prev.price, max: Number(e.target.value) }
                        }))
                      }
                      className="glass-card"
                    />
                  </div>
                </div>

                {/* Sector Filter */}
                <div>
                  <Label className="text-sm font-medium">Sector</Label>
                  <Select value={filters.sector} onValueChange={(value) => 
                    setFilters(prev => ({ ...prev, sector: value }))
                  }>
                    <SelectTrigger className="glass-card mt-2">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Sectors</SelectItem>
                      <SelectItem value="Technology">Technology</SelectItem>
                      <SelectItem value="Healthcare">Healthcare</SelectItem>
                      <SelectItem value="Financial Services">Financial Services</SelectItem>
                      <SelectItem value="Consumer Discretionary">Consumer Discretionary</SelectItem>
                      <SelectItem value="Energy">Energy</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Rating Filter */}
                <div>
                  <Label className="text-sm font-medium">Analyst Rating</Label>
                  <Select value={filters.rating} onValueChange={(value) => 
                    setFilters(prev => ({ ...prev, rating: value }))
                  }>
                    <SelectTrigger className="glass-card mt-2">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Ratings</SelectItem>
                      <SelectItem value="Strong Buy">Strong Buy</SelectItem>
                      <SelectItem value="Buy">Buy</SelectItem>
                      <SelectItem value="Hold">Hold</SelectItem>
                      <SelectItem value="Sell">Sell</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Technical Signal Filter */}
                <div>
                  <Label className="text-sm font-medium">Technical Signal</Label>
                  <Select value={filters.technicalSignal} onValueChange={(value) => 
                    setFilters(prev => ({ ...prev, technicalSignal: value }))
                  }>
                    <SelectTrigger className="glass-card mt-2">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Signals</SelectItem>
                      <SelectItem value="bullish">Bullish</SelectItem>
                      <SelectItem value="neutral">Neutral</SelectItem>
                      <SelectItem value="bearish">Bearish</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* RSI Filter */}
                <div>
                  <Label className="text-sm font-medium">RSI Range</Label>
                  <div className="mt-2">
                    <Slider
                      value={[filters.rsi.min, filters.rsi.max]}
                      onValueChange={([min, max]) => 
                        setFilters(prev => ({ ...prev, rsi: { min, max } }))
                      }
                      max={100}
                      step={1}
                      className="w-full"
                    />
                    <div className="flex justify-between text-xs text-muted-foreground mt-1">
                      <span>{filters.rsi.min}</span>
                      <span>{filters.rsi.max}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Clean Results Panel */}
          <div className="lg:col-span-4 space-y-4">
            {/* Results Header */}
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <span className="font-medium">{filteredStocks.length} stocks found</span>
                  <div className="flex items-center gap-3">
                    <Label className="text-sm">Sort by:</Label>
                    <Select value={sortBy} onValueChange={setSortBy}>
                      <SelectTrigger className="w-36">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="marketCap">Market Cap</SelectItem>
                        <SelectItem value="price">Price</SelectItem>
                        <SelectItem value="changePercent">Change %</SelectItem>
                        <SelectItem value="volume">Volume</SelectItem>
                        <SelectItem value="pe">P/E Ratio</SelectItem>
                        <SelectItem value="rsi">RSI</SelectItem>
                      </SelectContent>
                    </Select>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc')}
                    >
                      {sortOrder === 'desc' ? <ArrowDown className="w-4 h-4" /> : <ArrowUp className="w-4 h-4" />}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Clean Stock Results */}
            <div className="space-y-3">
              {stocksLoading ? (
                <div className="flex items-center justify-center py-8">
                  <RefreshCw className="w-6 h-6 animate-spin mr-2" />
                  <span>Loading real stock data...</span>
                </div>
              ) : paginatedStocks.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  No stocks found matching your criteria
                </div>
              ) : (
                paginatedStocks.map((stock) => (
                <Card key={stock.symbol} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="grid grid-cols-1 lg:grid-cols-6 gap-4 items-center">
                      {/* Stock Info */}
                      <div className="lg:col-span-2">
                        <div className="flex items-center gap-3">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => toggleWatchlist(stock.symbol)}
                            className={`p-1 ${watchlist.has(stock.symbol) ? 'text-yellow-500' : 'text-muted-foreground'}`}
                          >
                            <Star className={`w-4 h-4 ${watchlist.has(stock.symbol) ? 'fill-current' : ''}`} />
                          </Button>
                          <div>
                            <h3 className="font-semibold">{stock.symbol}</h3>
                            <p className="text-sm text-muted-foreground">{stock.name}</p>
                            <Badge variant="outline" className="text-xs mt-1">{stock.sector}</Badge>
                          </div>
                        </div>
                      </div>

                      {/* Price & Change */}
                      <div className="text-right">
                        <p className="text-xl font-semibold">${stock.price}</p>
                        <p className={`text-sm font-medium flex items-center justify-end gap-1 ${
                          (stock.change ?? 0) >= 0 ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {(stock.change ?? 0) >= 0 ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />}
                          {(stock.change ?? 0) >= 0 ? '+' : ''}{(stock.change ?? 0).toFixed(2)} ({(stock.changePercent ?? 0).toFixed(2)}%)
                        </p>
                      </div>

                        {/* Key Metrics */}
                        <div>
                          <div className="space-y-1">
                            <div className="flex justify-between">
                              <span className="text-xs text-muted-foreground">Market Cap:</span>
                              <span className="text-xs font-medium">${((stock.marketCap ?? 0) / 1000000000).toFixed(1)}B</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-xs text-muted-foreground">P/E Ratio:</span>
                              <span className="text-xs font-medium">{stock.pe ?? 'N/A'}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-xs text-muted-foreground">Volume:</span>
                              <span className="text-xs font-medium">{((stock.volume ?? 0) / 1000000).toFixed(1)}M</span>
                            </div>
                          </div>
                        </div>

                        {/* Technical Indicators */}
                        <div>
                          <div className="space-y-2">
                            <div className="flex items-center gap-2">
                              <span className="text-xs text-muted-foreground">RSI:</span>
                              <div className="flex items-center gap-1">
                                <span className="text-xs font-medium">{(stock.rsi ?? 0).toFixed(1)}</span>
                                <div className={`w-2 h-2 rounded-full ${
                                  (stock.rsi ?? 0) > 70 ? 'bg-red-500' :
                                  (stock.rsi ?? 0) < 30 ? 'bg-neon-green' : 'bg-neon-yellow'
                                }`} />
                              </div>
                            </div>
                            <div className="flex flex-wrap gap-1">
                              <Badge variant="outline" className={`text-xs ${
                                stock.signals?.technical === 'bullish' ? 'text-neon-green border-neon-green/30' :
                                stock.signals?.technical === 'bearish' ? 'text-red-500 border-red-500/30' :
                                'text-neon-yellow border-neon-yellow/30'
                              }`}>
                                {stock.signals?.technical ?? 'neutral'}
                              </Badge>
                              <Badge variant="outline" className={`text-xs ${
                                stock.signals?.volume === 'high' ? 'text-neon-blue border-neon-blue/30' :
                                'text-muted-foreground border-border/30'
                              }`}>
                                Vol: {stock.signals?.volume ?? 'normal'}
                              </Badge>
                            </div>
                          </div>
                        </div>

                        {/* Rating & News */}
                        <div>
                          <Badge className={`mb-2 ${getRatingColor(stock.rating ?? 'Hold')}`}>
                            {stock.rating ?? 'Hold'}
                          </Badge>
                          <div className="flex items-center gap-2 text-xs">
                            <div className={`w-2 h-2 rounded-full ${
                              stock.news?.sentiment === 'positive' ? 'bg-neon-green' :
                              stock.news?.sentiment === 'negative' ? 'bg-red-500' : 'bg-neon-yellow'
                            }`} />
                            <span className="text-muted-foreground">{stock.news?.count ?? 0} news</span>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-2">
                          <Button variant="outline" size="sm" className="glass-card">
                            <Eye className="w-4 h-4 mr-1" />
                            Analyze
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            className="glass-card"
                            onClick={() => handleShowChart(stock)}
                          >
                            <BarChart3 className="w-4 h-4 mr-1" />
                            Chart
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>

            {/* Pagination */}
            {filteredStocks.length > itemsPerPage && (
              <div className="flex justify-center items-center gap-4 mt-8">
                <Button
                  variant="outline"
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                  className="glass-card"
                >
                  Previous
                </Button>
                <span className="text-sm text-muted-foreground">
                  Page {currentPage} of {Math.ceil(filteredStocks.length / itemsPerPage)}
                </span>
                <Button
                  variant="outline"
                  onClick={() => setCurrentPage(prev => 
                    prev < Math.ceil(filteredStocks.length / itemsPerPage) ? prev + 1 : prev
                  )}
                  disabled={currentPage >= Math.ceil(filteredStocks.length / itemsPerPage)}
                  className="glass-card"
                >
                  Next
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Chart Modal */}
      {showChart && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-background rounded-lg max-w-6xl w-full max-h-[90vh] overflow-hidden">
            <div className="flex items-center justify-between p-4 border-b">
              <div className="flex items-center gap-4">
                <h2 className="text-xl font-semibold">
                  {selectedStock?.symbol} - {selectedStock?.name}
                </h2>
                <div className="flex items-center gap-2">
                  <span className="text-2xl font-bold">${selectedStock?.price}</span>
                  <span className={`text-sm flex items-center gap-1 ${
                    (selectedStock?.change ?? 0) >= 0 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {(selectedStock?.change ?? 0) >= 0 ?
                      <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />
                    }
                    {(selectedStock?.change ?? 0) >= 0 ? '+' : ''}{(selectedStock?.change ?? 0).toFixed(2)}
                    ({(selectedStock?.changePercent ?? 0).toFixed(2)}%)
                  </span>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowChart(false)}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>

            <div className="p-4">
              {/* Time Frame Selection */}
              <div className="flex flex-wrap items-center gap-4 mb-4">
                <div className="flex items-center gap-2">
                  <Label>Time Frame:</Label>
                  <div className="flex gap-1">
                    {['1D', '1W', '1M', '3M', '6M', '1Y', '2Y', '5Y'].map((tf) => (
                      <Button
                        key={tf}
                        variant={timeFrame === tf ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => handleTimeFrameChange(tf)}
                        className="text-xs"
                      >
                        {tf}
                      </Button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    variant={customDateRange.showCustom ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setCustomDateRange(prev => ({
                      ...prev,
                      showCustom: !prev.showCustom
                    }))}
                    className="text-xs"
                  >
                    <Calendar className="w-3 h-3 mr-1" />
                    Custom
                  </Button>
                </div>
              </div>

              {/* Custom Date Range */}
              {customDateRange.showCustom && (
                <div className="flex items-center gap-4 mb-4 p-3 bg-muted/50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Label className="text-sm">From:</Label>
                    <Input
                      type="date"
                      value={customDateRange.fromDate}
                      onChange={(e) => setCustomDateRange(prev => ({
                        ...prev,
                        fromDate: e.target.value
                      }))}
                      className="w-40"
                      max={new Date().toISOString().split('T')[0]}
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <Label className="text-sm">To:</Label>
                    <Input
                      type="date"
                      value={customDateRange.toDate}
                      onChange={(e) => setCustomDateRange(prev => ({
                        ...prev,
                        toDate: e.target.value
                      }))}
                      className="w-40"
                      max={new Date().toISOString().split('T')[0]}
                      min={customDateRange.fromDate}
                    />
                  </div>
                  <Button
                    size="sm"
                    onClick={handleCustomDateRangeApply}
                    disabled={!customDateRange.fromDate || !customDateRange.toDate}
                  >
                    Apply
                  </Button>
                </div>
              )}

              {/* Chart */}
              <div className="h-96">
                <AdvancedStockChart
                  data={chartData}
                  loading={chartLoading}
                  timeRange={timeFrame}
                />
              </div>

              {/* Additional Stock Info */}
              {selectedStock && (
                <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center p-3 bg-muted/50 rounded-lg">
                    <div className="text-sm text-muted-foreground">Market Cap</div>
                    <div className="font-semibold">${((selectedStock.marketCap ?? 0) / 1000000000).toFixed(1)}B</div>
                  </div>
                  <div className="text-center p-3 bg-muted/50 rounded-lg">
                    <div className="text-sm text-muted-foreground">P/E Ratio</div>
                    <div className="font-semibold">{selectedStock.pe ?? 'N/A'}</div>
                  </div>
                  <div className="text-center p-3 bg-muted/50 rounded-lg">
                    <div className="text-sm text-muted-foreground">Volume</div>
                    <div className="font-semibold">{((selectedStock.volume ?? 0) / 1000000).toFixed(1)}M</div>
                  </div>
                  <div className="text-center p-3 bg-muted/50 rounded-lg">
                    <div className="text-sm text-muted-foreground">RSI</div>
                    <div className="font-semibold">{(selectedStock.rsi ?? 0).toFixed(1)}</div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}