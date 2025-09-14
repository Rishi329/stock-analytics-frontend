'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { initFirebase } from '@/lib/firebase-client';
import { StockResponse } from '@/types';
import { useStockQuotes, useMarketStatus, useRealTimeQuotes } from '@/hooks/useRealStockData';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Skeleton } from './ui/skeleton';
import { 
  ArrowUp, 
  ArrowDown, 
  LineChart, 
  Activity, 
  TrendingUp, 
  TrendingDown, 
  LogOut, 
  AlertCircle, 
  RefreshCw,
  User,
  Settings,
  BarChart3,
  Zap,
  Sparkles,
  Rocket,
  Search,
  Target,
  Eye
} from 'lucide-react';
import StockChart from './StockChart';
import AdvancedStockChart from './AdvancedStockChart';
import UltraCleanSidebar from './UltraCleanSidebar';
import UserProfile from './UserProfile';
import AccountSettings from './AccountSettings';
import AdvancedAnalytics from './AdvancedAnalytics';
import TechnicalAnalysis from './TechnicalAnalysis';
import StockScreener from './StockScreener';
import OptionsFlow from './OptionsFlow';

const TIME_RANGES = [
  { value: '1D', label: '1 Day' },
  { value: '5D', label: '5 Days' },
  { value: '1W', label: '1 Week' },
  { value: '1M', label: '1 Month' },
  { value: '3M', label: '3 Months' },
  { value: '1Y', label: '1 Year' },
  { value: 'YTD', label: 'Year to Date' },
  { value: 'MTD', label: 'Month to Date' },
];

export default function Dashboard() {
  const [symbols, setSymbols] = useState('AAPL,MSFT,GOOGL');
  const [timeRange, setTimeRange] = useState('1M');
  const [activeView, setActiveView] = useState('dashboard');
  
  // Get real-time stock data
  const symbolList = symbols.split(',').map(s => s.trim()).filter(Boolean);
  const { data: stockQuotes, loading, error, refetch } = useStockQuotes(symbolList);
  const { isOpen: isMarketOpen } = useMarketStatus();
  const { quotes: realTimeQuotes, connected } = useRealTimeQuotes(symbolList);
  
  // Convert real-time quotes to the format expected by existing components
  const stockData = stockQuotes.reduce((acc, quote) => {
    acc[quote.symbol] = {
      close: [quote.price],
      timestamps: [new Date().toISOString()]
    };
    return acc;
  }, {} as StockResponse);

  const fetchStockData = async () => {
    refetch();
  };

  const handleSymbolsChange = (newSymbols: string) => {
    setSymbols(newSymbols);
  };

  const getPriceChange = (symbol: string) => {
    const quote = stockQuotes.find(q => q.symbol === symbol);
    if (!quote) return { change: 0, percent: 0 };
    
    return { 
      change: quote.change, 
      percent: quote.changePercent 
    };
  };

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const cardVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        duration: 0.5,
      },
    },
  };

  // Render different views
  if (activeView === 'profile') {
    return <UserProfile />;
  }

  if (activeView === 'settings') {
    return <AccountSettings />;
  }

  if (activeView === 'analytics') {
    return <AdvancedAnalytics />;
  }

  if (activeView === 'technical') {
    return <TechnicalAnalysis />;
  }

  if (activeView === 'screener') {
    return <StockScreener />;
  }

  if (activeView === 'options') {
    return <OptionsFlow />;
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="flex flex-col">
        {/* Clean Header */}
        <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-50">
          <div className="container mx-auto px-6 py-4">
            <div className="flex items-center justify-between">
              {/* Logo */}
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
                  <Rocket className="h-5 w-5 text-primary-foreground" />
                </div>
                <div>
                  <h1 className="text-xl font-semibold">StockPulse</h1>
                  <p className="text-xs text-muted-foreground">Professional Trading</p>
                </div>
              </div>
            
              {/* Market Status & Navigation */}
              <div className="flex items-center gap-6">
                {/* Market Status */}
                <div className="hidden md:flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${isMarketOpen ? 'bg-green-500' : 'bg-red-500'} animate-pulse`} />
                  <span className="text-sm text-muted-foreground">
                    {isMarketOpen ? 'Market Open' : 'Market Closed'}
                    {connected && <span className="text-primary ml-1">• Live</span>}
                  </span>
                </div>
                
                {/* Clean Navigation */}
                <nav className="hidden lg:flex items-center gap-1">
                  {[
                    { id: 'technical', label: 'Charts', icon: Target },
                    { id: 'screener', label: 'Screener', icon: Search },
                    { id: 'options', label: 'Options', icon: Eye },
                    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
                  ].map(({ id, label, icon: Icon }) => (
                    <Button
                      key={id}
                      variant={activeView === id ? "secondary" : "ghost"}
                      size="sm"
                      onClick={() => setActiveView(id)}
                      className="text-sm font-medium"
                    >
                      <Icon className="h-4 w-4 mr-2" />
                      {label}
                    </Button>
                  ))}
                </nav>

                {/* Profile & Settings */}
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setActiveView('profile')}
                    className="text-sm font-medium"
                  >
                    <User className="h-4 w-4 mr-2" />
                    Profile
                  </Button>
                  
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setActiveView('settings')}
                  >
                    <Settings className="h-4 w-4" />
                  </Button>
                  
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={async () => {
                      const { firebase } = await initFirebase();
                      await firebase.auth().signOut();
                    }}
                    className="text-muted-foreground hover:text-destructive"
                  >
                    <LogOut className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Clean Main Content */}
        <main className="flex-1 container mx-auto px-6 py-8">
          {error && (
            <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4 mb-6">
              <div className="flex items-center gap-3">
                <AlertCircle className="h-5 w-5 text-destructive flex-shrink-0" />
                <div className="flex-1">
                  <h3 className="font-medium text-destructive">Error Loading Data</h3>
                  <p className="text-sm text-destructive/80 mt-1">{error}</p>
                </div>
                <Button variant="outline" size="sm" onClick={fetchStockData}>
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Retry
                </Button>
              </div>
            </div>
          )}

          {/* Clean Stock Cards */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
            {stockQuotes.map((quote) => {
              const isPositive = quote.change >= 0;
              const realTimeQuote = realTimeQuotes[quote.symbol] || quote;
              
              return (
                <Card key={quote.symbol} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h3 className="font-semibold text-lg">{quote.symbol}</h3>
                        <div className="flex items-center gap-2 mt-1">
                          <div className={`w-2 h-2 rounded-full ${isPositive ? 'bg-green-500' : 'bg-red-500'}`} />
                          <span className="text-xs text-muted-foreground">
                            Vol: {(realTimeQuote.volume / 1000000).toFixed(1)}M
                          </span>
                          {realTimeQuote !== quote && (
                            <span className="text-xs text-primary">Live</span>
                          )}
                        </div>
                      </div>
                      <div className={`p-2 rounded-lg ${isPositive ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
                        {isPositive ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
                      </div>
                    </div>
                    
                    <div className="space-y-1">
                      <div className="text-2xl font-bold">
                        ${realTimeQuote.price?.toFixed(2) ?? '0.00'}
                      </div>
                      <div className={`text-sm font-medium ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
                        {isPositive ? '+' : ''}${Math.abs(realTimeQuote.change || 0).toFixed(2)} 
                        ({isPositive ? '+' : ''}{(realTimeQuote.changePercent || 0).toFixed(2)}%)
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* New Layout with Ultra Clean Sidebar */}
          <div className="flex h-[calc(100vh-200px)]">
            {/* Ultra Clean Sidebar */}
            <UltraCleanSidebar
              symbols={symbols}
              onSymbolsChange={handleSymbolsChange}
              onFetch={fetchStockData}
              loading={loading}
              stockQuotes={stockQuotes}
              realTimeQuotes={realTimeQuotes}
              isMarketOpen={isMarketOpen}
              connected={connected}
            />
            
            {/* Main Chart Area */}
            <div className="flex-1 p-6">
              <Card className="h-full border-0 shadow-sm">
                <CardHeader className="flex flex-row items-center justify-between pb-4">
                  <div>
                    <CardTitle className="text-xl flex items-center gap-2 text-gray-900">
                      <LineChart className="w-5 h-5 text-blue-600" />
                      Market Overview
                    </CardTitle>
                    <CardDescription className="text-gray-500">Real-time stock performance</CardDescription>
                  </div>
                  <Select value={timeRange} onValueChange={setTimeRange}>
                    <SelectTrigger className="w-32 border-gray-200">
                      <SelectValue placeholder="Select range" />
                    </SelectTrigger>
                    <SelectContent>
                      {TIME_RANGES.map((range) => (
                        <SelectItem key={range.value} value={range.value}>
                          {range.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </CardHeader>
                <CardContent>
                  <div className="h-[500px] w-full">
                    {loading ? (
                      <div className="h-full flex items-center justify-center">
                        <div className="text-center space-y-4">
                          <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto" />
                          <p className="text-sm text-gray-500">Loading market data...</p>
                        </div>
                      </div>
                    ) : (
                      <AdvancedStockChart data={stockData} loading={loading} timeRange={timeRange} />
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}