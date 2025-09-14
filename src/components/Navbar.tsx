'use client';

import { useState, useEffect } from 'react';
import { TrendingUp, Globe, Settings, LogOut, RefreshCw, User, Newspaper, BarChart3 } from 'lucide-react';
import { useRouter, usePathname } from 'next/navigation';
import DataSourceSwitcher from './DataSourceSwitcher';
import UserProfile from './UserProfile';
import { DataSource, dataSourceService } from '@/services/dataSourceService';

interface NavbarProps {
  onLogout: () => void;
  onDataSourceChange?: (source: DataSource) => void;
  user?: any; // Firebase user object
}

type Exchange = {
  id: string;
  name: string;
  symbol: string;
  suffix: string;
  timezone: string;
};

const EXCHANGES: Exchange[] = [
  { id: 'nasdaq', name: 'NASDAQ', symbol: 'NASDAQ', suffix: '', timezone: 'America/New_York' },
  { id: 'nyse', name: 'NYSE', symbol: 'NYSE', suffix: '', timezone: 'America/New_York' },
  { id: 'lse', name: 'London Stock Exchange', symbol: 'LSE', suffix: '.L', timezone: 'Europe/London' },
  { id: 'tsx', name: 'Toronto Stock Exchange', symbol: 'TSX', suffix: '.TO', timezone: 'America/Toronto' },
  { id: 'nse', name: 'National Stock Exchange India', symbol: 'NSE', suffix: '.NS', timezone: 'Asia/Kolkata' },
  { id: 'asx', name: 'Australian Securities Exchange', symbol: 'ASX', suffix: '.AX', timezone: 'Australia/Sydney' },
  { id: 'hkex', name: 'Hong Kong Exchange', symbol: 'HKEX', suffix: '.HK', timezone: 'Asia/Hong_Kong' },
  { id: 'sse', name: 'Shanghai Stock Exchange', symbol: 'SSE', suffix: '.SS', timezone: 'Asia/Shanghai' }
];

export default function Navbar({ onLogout, onDataSourceChange, user }: NavbarProps) {
  const [currentExchange, setCurrentExchange] = useState<Exchange>(EXCHANGES[0]);
  const [isExchangeDropdownOpen, setIsExchangeDropdownOpen] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<string>('');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showUserProfile, setShowUserProfile] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    setLastUpdated(new Date().toLocaleTimeString());
  }, []);

  const handleExchangeChange = (exchange: Exchange) => {
    setCurrentExchange(exchange);
    setIsExchangeDropdownOpen(false);
    // Store selected exchange in localStorage
    localStorage.setItem('selectedExchange', JSON.stringify(exchange));
    // You can add callback here to notify parent component about exchange change
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    // Clear cache in data source service
    dataSourceService.clearCache?.();
    setLastUpdated(new Date().toLocaleTimeString());
    setTimeout(() => setIsRefreshing(false), 1000);
  };

  // Load saved exchange on component mount
  useEffect(() => {
    const savedExchange = localStorage.getItem('selectedExchange');
    if (savedExchange) {
      try {
        setCurrentExchange(JSON.parse(savedExchange));
      } catch (e) {
        console.error('Error parsing saved exchange:', e);
      }
    }
  }, []);

  return (
    <nav className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 shadow-xl border-b border-slate-700">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo and Title */}
          <div className="flex items-center space-x-3">
            <div className="flex items-center justify-center w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg">
              <TrendingUp className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                Stock Analytics
              </h1>
              <p className="text-xs text-slate-400 -mt-1">Real-time Market Data</p>
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center space-x-4">
            {/* Exchange Selector */}
            <div className="relative">
              <button
                onClick={() => setIsExchangeDropdownOpen(!isExchangeDropdownOpen)}
                className="flex items-center space-x-2 px-3 py-2 bg-slate-700/50 hover:bg-slate-600/50 rounded-lg transition-all duration-200 border border-slate-600 hover:border-slate-500"
              >
                <Globe className="w-4 h-4 text-blue-400" />
                <span className="text-sm font-medium text-white">{currentExchange.symbol}</span>
                <div className="w-1 h-1 bg-green-400 rounded-full animate-pulse"></div>
              </button>

              {isExchangeDropdownOpen && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setIsExchangeDropdownOpen(false)}
                  />
                  <div className="absolute right-0 mt-2 w-72 bg-slate-800 rounded-xl shadow-2xl border border-slate-600 z-20 overflow-hidden">
                    <div className="p-3 border-b border-slate-700 bg-slate-900/50">
                      <h3 className="text-sm font-semibold text-white flex items-center">
                        <Globe className="w-4 h-4 mr-2 text-blue-400" />
                        Select Exchange
                      </h3>
                      <p className="text-xs text-slate-400 mt-1">Choose your preferred stock exchange</p>
                    </div>
                    <div className="max-h-64 overflow-y-auto">
                      {EXCHANGES.map((exchange) => (
                        <button
                          key={exchange.id}
                          onClick={() => handleExchangeChange(exchange)}
                          className={`w-full px-4 py-3 text-left hover:bg-slate-700/50 transition-colors border-b border-slate-700/50 last:border-b-0 ${
                            exchange.id === currentExchange.id ? 'bg-slate-700/30' : ''
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <div>
                              <div className="flex items-center space-x-2">
                                <span className="text-sm font-medium text-white">{exchange.symbol}</span>
                                {exchange.id === currentExchange.id && (
                                  <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                                )}
                              </div>
                              <p className="text-xs text-slate-400 mt-1">{exchange.name}</p>
                              <p className="text-xs text-slate-500">{exchange.timezone}</p>
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Data Source Switcher */}
            <DataSourceSwitcher onSourceChange={onDataSourceChange} />

            {/* Refresh Button */}
            <button
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="flex items-center space-x-1 px-3 py-2 bg-slate-700/50 hover:bg-slate-600/50 rounded-lg transition-all duration-200 border border-slate-600 hover:border-slate-500 disabled:opacity-50"
              title="Refresh data"
            >
              <RefreshCw className={`w-4 h-4 text-green-400 ${isRefreshing ? 'animate-spin' : ''}`} />
              <span className="text-xs text-slate-300">{lastUpdated}</span>
            </button>

            {/* Dashboard Button (only show when not on dashboard) */}
            {pathname !== '/dashboard' && (
              <button
                onClick={() => router.push('/dashboard')}
                className="flex items-center space-x-2 p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-700/50 transition-all duration-200"
                title="Dashboard"
              >
                <BarChart3 className="w-5 h-5" />
                <span className="text-sm font-medium hidden md:block">Dashboard</span>
              </button>
            )}

            {/* News Button */}
            <button
              onClick={() => router.push('/news')}
              className={`flex items-center space-x-2 p-2 rounded-lg transition-all duration-200 ${
                pathname?.startsWith('/news')
                  ? 'text-blue-400 bg-blue-500/10'
                  : 'text-slate-400 hover:text-white hover:bg-slate-700/50'
              }`}
              title="Market News"
            >
              <Newspaper className="w-5 h-5" />
              <span className="text-sm font-medium hidden md:block">News</span>
            </button>

            {/* User Profile Button */}
            <button
              onClick={() => setShowUserProfile(true)}
              className="flex items-center space-x-2 p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-700/50 transition-all duration-200"
              title="User Profile"
            >
              <User className="w-5 h-5" />
              {user?.displayName && (
                <span className="text-sm font-medium hidden md:block">
                  {user.displayName.split(' ')[0]}
                </span>
              )}
            </button>

            {/* Logout Button */}
            <button
              onClick={onLogout}
              className="flex items-center space-x-2 px-3 py-2 text-red-400 hover:text-white hover:bg-red-500/20 rounded-lg transition-all duration-200 border border-red-500/20 hover:border-red-500/40"
            >
              <LogOut className="w-4 h-4" />
              <span className="text-sm font-medium">Logout</span>
            </button>
          </div>
        </div>
      </div>

      {/* User Profile Modal */}
      {showUserProfile && (
        <UserProfile
          user={user}
          onClose={() => setShowUserProfile(false)}
        />
      )}
    </nav>
  );
}