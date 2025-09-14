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
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';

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

  // Mock stock data
  const allStocks: Stock[] = useMemo(() => [
    {
      symbol: 'AAPL',
      name: 'Apple Inc.',
      price: 182.52,
      change: 2.34,
      changePercent: 1.30,
      volume: 45234567,
      marketCap: 2800000000000,
      pe: 28.5,
      eps: 6.40,
      dividend: 0.96,
      beta: 1.2,
      rsi: 65.8,
      ma50: 180.45,
      ma200: 175.30,
      support: 175.50,
      resistance: 185.20,
      sector: 'Technology',
      rating: 'Buy',
      signals: {
        technical: 'bullish',
        momentum: 'strong',
        volume: 'high',
      },
      news: {
        sentiment: 'positive',
        count: 12,
      },
    },
    {
      symbol: 'GOOGL',
      name: 'Alphabet Inc.',
      price: 138.21,
      change: -1.45,
      changePercent: -1.04,
      volume: 23456789,
      marketCap: 1700000000000,
      pe: 24.2,
      eps: 5.71,
      dividend: 0.0,
      beta: 1.1,
      rsi: 45.2,
      ma50: 140.80,
      ma200: 135.60,
      support: 135.00,
      resistance: 142.50,
      sector: 'Technology',
      rating: 'Hold',
      signals: {
        technical: 'bearish',
        momentum: 'weak',
        volume: 'normal',
      },
      news: {
        sentiment: 'neutral',
        count: 8,
      },
    },
    {
      symbol: 'TSLA',
      name: 'Tesla, Inc.',
      price: 248.50,
      change: 12.75,
      changePercent: 5.41,
      volume: 89765432,
      marketCap: 790000000000,
      pe: 65.4,
      eps: 3.80,
      dividend: 0.0,
      beta: 2.1,
      rsi: 78.9,
      ma50: 235.20,
      ma200: 220.10,
      support: 240.00,
      resistance: 255.00,
      sector: 'Consumer Discretionary',
      rating: 'Strong Buy',
      signals: {
        technical: 'bullish',
        momentum: 'strong',
        volume: 'high',
      },
      news: {
        sentiment: 'positive',
        count: 15,
      },
    },
    {
      symbol: 'MSFT',
      name: 'Microsoft Corporation',
      price: 378.85,
      change: -2.15,
      changePercent: -0.56,
      volume: 34567890,
      marketCap: 2900000000000,
      pe: 32.1,
      eps: 11.80,
      dividend: 3.0,
      beta: 0.9,
      rsi: 52.3,
      ma50: 380.25,
      ma200: 365.80,
      support: 375.00,
      resistance: 385.00,
      sector: 'Technology',
      rating: 'Buy',
      signals: {
        technical: 'neutral',
        momentum: 'neutral',
        volume: 'normal',
      },
      news: {
        sentiment: 'positive',
        count: 10,
      },
    },
    {
      symbol: 'NVDA',
      name: 'NVIDIA Corporation',
      price: 875.30,
      change: 45.20,
      changePercent: 5.44,
      volume: 67891234,
      marketCap: 2200000000000,
      pe: 70.5,
      eps: 12.40,
      dividend: 0.16,
      beta: 1.7,
      rsi: 82.1,
      ma50: 820.15,
      ma200: 750.40,
      support: 850.00,
      resistance: 900.00,
      sector: 'Technology',
      rating: 'Strong Buy',
      signals: {
        technical: 'bullish',
        momentum: 'strong',
        volume: 'high',
      },
      news: {
        sentiment: 'positive',
        count: 20,
      },
    },
    {
      symbol: 'AMZN',
      name: 'Amazon.com, Inc.',
      price: 155.89,
      change: -3.21,
      changePercent: -2.02,
      volume: 45678901,
      marketCap: 1600000000000,
      pe: 45.8,
      eps: 3.40,
      dividend: 0.0,
      beta: 1.3,
      rsi: 38.7,
      ma50: 158.95,
      ma200: 152.30,
      support: 150.00,
      resistance: 162.00,
      sector: 'Consumer Discretionary',
      rating: 'Hold',
      signals: {
        technical: 'bearish',
        momentum: 'weak',
        volume: 'high',
      },
      news: {
        sentiment: 'negative',
        count: 7,
      },
    },
    // Add more mock stocks...
  ], []);

  const filteredStocks = useMemo(() => {
    let filtered = allStocks.filter(stock => {
      const matchesSearch = stock.symbol.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           stock.name.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesFilters = 
        stock.marketCap >= filters.marketCap.min &&
        stock.marketCap <= filters.marketCap.max &&
        stock.price >= filters.price.min &&
        stock.price <= filters.price.max &&
        stock.pe >= filters.pe.min &&
        stock.pe <= filters.pe.max &&
        stock.volume >= filters.volume.min &&
        stock.rsi >= filters.rsi.min &&
        stock.rsi <= filters.rsi.max &&
        (filters.sector === 'all' || stock.sector === filters.sector) &&
        (filters.rating === 'all' || stock.rating === filters.rating) &&
        (filters.technicalSignal === 'all' || stock.signals.technical === filters.technicalSignal) &&
        stock.dividend >= filters.dividendYield.min;

      return matchesSearch && matchesFilters;
    });

    // Sort
    filtered.sort((a, b) => {
      const aVal = a[sortBy as keyof Stock] as number;
      const bVal = b[sortBy as keyof Stock] as number;
      return sortOrder === 'desc' ? bVal - aVal : aVal - bVal;
    });

    return filtered;
  }, [allStocks, searchTerm, filters, sortBy, sortOrder]);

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
            <Button>
              <RefreshCw className="w-4 h-4 mr-2" />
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
          </motion.div>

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
              {paginatedStocks.map((stock) => (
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
                          stock.change >= 0 ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {stock.change >= 0 ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />}
                          {stock.change >= 0 ? '+' : ''}{stock.change.toFixed(2)} ({stock.changePercent.toFixed(2)}%)
                        </p>
                      </div>

                        {/* Key Metrics */}
                        <div>
                          <div className="space-y-1">
                            <div className="flex justify-between">
                              <span className="text-xs text-muted-foreground">Market Cap:</span>
                              <span className="text-xs font-medium">${(stock.marketCap / 1000000000).toFixed(1)}B</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-xs text-muted-foreground">P/E Ratio:</span>
                              <span className="text-xs font-medium">{stock.pe}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-xs text-muted-foreground">Volume:</span>
                              <span className="text-xs font-medium">{(stock.volume / 1000000).toFixed(1)}M</span>
                            </div>
                          </div>
                        </div>

                        {/* Technical Indicators */}
                        <div>
                          <div className="space-y-2">
                            <div className="flex items-center gap-2">
                              <span className="text-xs text-muted-foreground">RSI:</span>
                              <div className="flex items-center gap-1">
                                <span className="text-xs font-medium">{stock.rsi.toFixed(1)}</span>
                                <div className={`w-2 h-2 rounded-full ${
                                  stock.rsi > 70 ? 'bg-red-500' : 
                                  stock.rsi < 30 ? 'bg-neon-green' : 'bg-neon-yellow'
                                }`} />
                              </div>
                            </div>
                            <div className="flex flex-wrap gap-1">
                              <Badge variant="outline" className={`text-xs ${
                                stock.signals.technical === 'bullish' ? 'text-neon-green border-neon-green/30' :
                                stock.signals.technical === 'bearish' ? 'text-red-500 border-red-500/30' :
                                'text-neon-yellow border-neon-yellow/30'
                              }`}>
                                {stock.signals.technical}
                              </Badge>
                              <Badge variant="outline" className={`text-xs ${
                                stock.signals.volume === 'high' ? 'text-neon-blue border-neon-blue/30' :
                                'text-muted-foreground border-border/30'
                              }`}>
                                Vol: {stock.signals.volume}
                              </Badge>
                            </div>
                          </div>
                        </div>

                        {/* Rating & News */}
                        <div>
                          <Badge className={`mb-2 ${getRatingColor(stock.rating)}`}>
                            {stock.rating}
                          </Badge>
                          <div className="flex items-center gap-2 text-xs">
                            <div className={`w-2 h-2 rounded-full ${
                              stock.news.sentiment === 'positive' ? 'bg-neon-green' :
                              stock.news.sentiment === 'negative' ? 'bg-red-500' : 'bg-neon-yellow'
                            }`} />
                            <span className="text-muted-foreground">{stock.news.count} news</span>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-2">
                          <Button variant="outline" size="sm" className="glass-card">
                            <Eye className="w-4 h-4 mr-1" />
                            Analyze
                          </Button>
                          <Button variant="outline" size="sm" className="glass-card">
                            <BarChart3 className="w-4 h-4 mr-1" />
                            Chart
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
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
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}