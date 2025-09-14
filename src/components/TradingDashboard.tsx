'use client';

import { useState, useEffect } from 'react';
import { initFirebase } from '@/lib/firebase-client';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { 
  BarChart3, 
  TrendingUp, 
  TrendingDown, 
  Activity, 
  Bot, 
  DollarSign, 
  LogOut,
  Settings,
  PieChart,
  LineChart,
  Zap,
  ArrowUpRight,
  ArrowDownRight,
  Moon,
  Bell
} from 'lucide-react';
import TradingChart from './TradingChart';

const monthlyData = [
  { month: 'Feb', value: 30100 },
  { month: 'Mar', value: 34700 },
  { month: 'Apr', value: 39900 },
  { month: 'May', value: 45670 },
  { month: 'Jun', value: 52750 }
];

const recentTrades = [
  { symbol: 'BTC/USDT', profit: 3354.0, positive: true },
  { symbol: 'ETH/USDT', profit: 2340, positive: true },
  { symbol: 'SOL/USDT', profit: -1340, positive: false },
  { symbol: 'BNB/USDT', profit: 1240, positive: true }
];

export default function TradingDashboard() {
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const setupAuth = async () => {
      const { firebase } = await initFirebase();
      const currentUser = firebase.auth().currentUser;
      setUser(currentUser);
    };
    setupAuth();
  }, []);

  const handleLogout = async () => {
    const { firebase } = await initFirebase();
    await firebase.auth().signOut();
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white flex">
      {/* Sidebar */}
      <div className="w-64 bg-gray-800 border-r border-gray-700">
        <div className="p-6">
          <div className="flex items-center space-x-3 mb-8">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <BarChart3 className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">DefibotX</h2>
              <p className="text-xs text-gray-400">AI Trading</p>
            </div>
          </div>

          <nav className="space-y-1">
            <div className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-3">Main</div>
            
            <a href="#" className="flex items-center space-x-3 px-3 py-2 bg-gray-700 rounded-lg text-white">
              <BarChart3 className="w-4 h-4" />
              <span>Dashboard</span>
            </a>
            
            <a href="#" className="flex items-center space-x-3 px-3 py-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg transition-colors">
              <PieChart className="w-4 h-4" />
              <span>My Assets</span>
            </a>
            
            <a href="#" className="flex items-center space-x-3 px-3 py-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg transition-colors">
              <LineChart className="w-4 h-4" />
              <span>My Analytics</span>
            </a>

            <div className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-3 mt-6">Trading & Bots</div>
            
            <a href="#" className="flex items-center space-x-3 px-3 py-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg transition-colors">
              <Activity className="w-4 h-4" />
              <span>Trading</span>
            </a>
            
            <div className="pl-3">
              <a href="#" className="flex items-center space-x-3 px-3 py-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg transition-colors">
                <span>Control Panel</span>
              </a>
            </div>
            
            <a href="#" className="flex items-center space-x-3 px-3 py-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg transition-colors">
              <Bot className="w-4 h-4" />
              <span>AI Bot</span>
            </a>
            
            <a href="#" className="flex items-center space-x-3 px-3 py-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg transition-colors">
              <Zap className="w-4 h-4" />
              <span>Signal Bot</span>
            </a>
            
            <a href="#" className="flex items-center space-x-3 px-3 py-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg transition-colors">
              <TrendingUp className="w-4 h-4" />
              <span>DCA Bot</span>
            </a>
          </nav>

          <div className="mt-auto pt-8">
            <a href="#" className="flex items-center space-x-3 px-3 py-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg transition-colors">
              <Settings className="w-4 h-4" />
              <span>Settings</span>
            </a>
            
            <button 
              onClick={handleLogout}
              className="flex items-center space-x-3 px-3 py-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg transition-colors w-full"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          </div>

          <div className="mt-6 p-3 bg-gray-700 rounded-lg">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gray-600 rounded-full"></div>
              <div className="flex-1">
                <p className="text-sm font-medium text-white">Ayaan Zafar</p>
                <p className="text-xs text-gray-400">Pro Plan</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Top Bar */}
        <div className="bg-gray-800 border-b border-gray-700 px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-6">
              <div className="text-sm text-gray-400">assets...</div>
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <span className="text-white font-medium">BTC/USD</span>
                  <span className="text-white">$68,245.32</span>
                  <span className="text-green-400 text-sm">+2.4%</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-white font-medium">ETH/USD</span>
                  <span className="text-white">$3,892.17</span>
                  <span className="text-red-400 text-sm">-0.8%</span>
                </div>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <Button variant="ghost" size="icon" className="text-gray-400 hover:text-white">
                <Moon className="w-5 h-5" />
              </Button>
              <Button variant="ghost" size="icon" className="text-gray-400 hover:text-white">
                <Bell className="w-5 h-5" />
              </Button>
              <Button className="bg-blue-600 hover:bg-blue-700">
                Connect Wallet
              </Button>
              <div className="w-8 h-8 bg-gray-600 rounded-full"></div>
            </div>
          </div>
        </div>

        {/* Dashboard Content */}
        <div className="flex-1 p-6 space-y-6">
          {/* Metric Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="bg-gray-800 border-gray-700">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-400">Active Bots</CardTitle>
                <Bot className="w-4 h-4 text-gray-400" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-white">+12</div>
                <p className="text-xs text-green-400">+2 since last login</p>
              </CardContent>
            </Card>

            <Card className="bg-gray-800 border-gray-700">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-400">Total Profit</CardTitle>
                <DollarSign className="w-4 h-4 text-gray-400" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-white">+$12,234</div>
                <p className="text-xs text-green-400">+19% from last month</p>
              </CardContent>
            </Card>

            <Card className="bg-gray-800 border-gray-700">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-400">Active Trades</CardTitle>
                <Activity className="w-4 h-4 text-gray-400" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-white">+573</div>
                <p className="text-xs text-green-400">+201 since yesterday</p>
              </CardContent>
            </Card>
          </div>

          {/* Chart and Recent Trades */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Monthly Chart */}
            <div className="lg:col-span-2">
              <Card className="bg-gray-800 border-gray-700 h-full">
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle className="text-white">Monthly Performance</CardTitle>
                    <p className="text-sm text-gray-400">You made 265 trades this month.</p>
                  </div>
                  <Button variant="outline" size="sm" className="bg-blue-600 text-white border-blue-600">
                    Monthly
                  </Button>
                </CardHeader>
                <CardContent>
                  <TradingChart data={monthlyData} />
                </CardContent>
              </Card>
            </div>

            {/* Recent Trades */}
            <div>
              <Card className="bg-gray-800 border-gray-700 h-full">
                <CardHeader>
                  <CardTitle className="text-white">Recent Trades</CardTitle>
                  <p className="text-sm text-gray-400">You made 265 trades this month.</p>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {recentTrades.map((trade, index) => (
                      <div key={index} className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className={`p-2 rounded-full ${trade.positive ? 'bg-green-500/20' : 'bg-red-500/20'}`}>
                            {trade.positive ? (
                              <ArrowUpRight className="w-4 h-4 text-green-400" />
                            ) : (
                              <ArrowDownRight className="w-4 h-4 text-red-400" />
                            )}
                          </div>
                          <span className="text-white font-medium">{trade.symbol}</span>
                        </div>
                        <div className={`text-right ${trade.positive ? 'text-green-400' : 'text-red-400'}`}>
                          <div className="font-medium">
                            {trade.positive ? '+' : ''}${Math.abs(trade.profit).toLocaleString()}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}