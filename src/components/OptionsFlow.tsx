'use client';

import { useState, useEffect, useMemo } from 'react';
import ReactEChartsCore from 'echarts-for-react/lib/core';
import * as echarts from 'echarts/core';
import {
  BarChart,
  ScatterChart,
  LineChart,
} from 'echarts/charts';
import {
  TitleComponent,
  TooltipComponent,
  GridComponent,
  LegendComponent,
  DataZoomComponent,
} from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';
import {
  TrendingUp,
  TrendingDown,
  Activity,
  DollarSign,
  Users,
  Zap,
  Target,
  AlertTriangle,
  Eye,
  Filter,
  ArrowUp,
  ArrowDown,
  Clock,
  Building,
  Percent,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

// Register ECharts components
echarts.use([
  BarChart,
  ScatterChart,
  LineChart,
  TitleComponent,
  TooltipComponent,
  GridComponent,
  LegendComponent,
  DataZoomComponent,
  CanvasRenderer,
]);

interface OptionFlow {
  id: string;
  symbol: string;
  type: 'call' | 'put';
  strike: number;
  expiry: string;
  premium: number;
  volume: number;
  openInterest: number;
  delta: number;
  gamma: number;
  theta: number;
  vega: number;
  impliedVolatility: number;
  sentiment: 'bullish' | 'bearish' | 'neutral';
  size: 'small' | 'medium' | 'large' | 'whale';
  timestamp: string;
  spotPrice: number;
  moneyness: number; // strike/spot
}

interface InstitutionalActivity {
  symbol: string;
  institution: string;
  action: 'buy' | 'sell';
  shares: number;
  price: number;
  value: number;
  timestamp: string;
  filingType: '13F' | '4' | '8K' | 'Other';
  significance: 'high' | 'medium' | 'low';
}

interface DarkPoolActivity {
  symbol: string;
  volume: number;
  avgPrice: number;
  timestamp: string;
  percentOfFloat: number;
  sentiment: 'accumulation' | 'distribution' | 'neutral';
}

export default function OptionsFlow() {
  const [activeTab, setActiveTab] = useState('flow');
  const [timeframe, setTimeframe] = useState('1D');
  const [filterSize, setFilterSize] = useState('all');
  const [filterType, setFilterType] = useState('all');

  const [optionsData, setOptionsData] = useState<OptionFlow[]>([
    {
      id: '1',
      symbol: 'AAPL',
      type: 'call',
      strike: 185,
      expiry: '2024-02-16',
      premium: 3.45,
      volume: 15000,
      openInterest: 45000,
      delta: 0.65,
      gamma: 0.03,
      theta: -0.15,
      vega: 0.25,
      impliedVolatility: 0.28,
      sentiment: 'bullish',
      size: 'whale',
      timestamp: '2024-01-15T14:30:00Z',
      spotPrice: 182.52,
      moneyness: 1.014,
    },
    {
      id: '2',
      symbol: 'TSLA',
      type: 'put',
      strike: 240,
      expiry: '2024-01-26',
      premium: 8.20,
      volume: 8500,
      openInterest: 12000,
      delta: -0.45,
      gamma: 0.02,
      theta: -0.35,
      vega: 0.40,
      impliedVolatility: 0.65,
      sentiment: 'bearish',
      size: 'large',
      timestamp: '2024-01-15T14:25:00Z',
      spotPrice: 248.50,
      moneyness: 0.966,
    },
    {
      id: '3',
      symbol: 'NVDA',
      type: 'call',
      strike: 900,
      expiry: '2024-03-15',
      premium: 45.80,
      volume: 3200,
      openInterest: 8500,
      delta: 0.72,
      gamma: 0.001,
      theta: -0.85,
      vega: 1.20,
      impliedVolatility: 0.52,
      sentiment: 'bullish',
      size: 'whale',
      timestamp: '2024-01-15T14:20:00Z',
      spotPrice: 875.30,
      moneyness: 1.028,
    },
    // Add more mock data...
  ]);

  const [institutionalData, setInstitutionalData] = useState<InstitutionalActivity[]>([
    {
      symbol: 'AAPL',
      institution: 'Berkshire Hathaway',
      action: 'buy',
      shares: 2500000,
      price: 181.25,
      value: 453125000,
      timestamp: '2024-01-15T10:00:00Z',
      filingType: '13F',
      significance: 'high',
    },
    {
      symbol: 'GOOGL',
      institution: 'BlackRock',
      action: 'sell',
      shares: 1200000,
      price: 139.50,
      value: 167400000,
      timestamp: '2024-01-15T11:30:00Z',
      filingType: '4',
      significance: 'medium',
    },
    // Add more mock data...
  ]);

  const [darkPoolData, setDarkPoolData] = useState<DarkPoolActivity[]>([
    {
      symbol: 'AAPL',
      volume: 8500000,
      avgPrice: 182.15,
      timestamp: '2024-01-15T15:00:00Z',
      percentOfFloat: 0.055,
      sentiment: 'accumulation',
    },
    {
      symbol: 'MSFT',
      volume: 3200000,
      avgPrice: 378.90,
      timestamp: '2024-01-15T14:45:00Z',
      percentOfFloat: 0.043,
      sentiment: 'distribution',
    },
    // Add more mock data...
  ]);

  // Options flow chart
  const optionsFlowChart = useMemo(() => {
    const calls = optionsData.filter(opt => opt.type === 'call');
    const puts = optionsData.filter(opt => opt.type === 'put');

    return {
      backgroundColor: 'transparent',
      tooltip: {
        trigger: 'item',
        backgroundColor: 'rgba(0, 0, 0, 0.9)',
        borderColor: '#8b5cf6',
        borderWidth: 1,
        textStyle: { color: '#fff' },
        formatter: function(params: any) {
          const data = params.data;
          return `
            <div style="padding: 8px;">
              <div style="font-weight: bold; margin-bottom: 4px;">${data.symbol} ${data.type.toUpperCase()}</div>
              <div>Strike: $${data.strike}</div>
              <div>Premium: $${data.premium}</div>
              <div>Volume: ${data.volume.toLocaleString()}</div>
              <div>IV: ${(data.impliedVolatility * 100).toFixed(1)}%</div>
            </div>
          `;
        },
      },
      legend: {
        data: ['Calls', 'Puts'],
        textStyle: { color: '#64748b' },
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '3%',
        containLabel: true,
      },
      xAxis: {
        type: 'value',
        name: 'Strike Price',
        axisLine: { lineStyle: { color: '#334155' } },
        axisLabel: { color: '#64748b' },
        splitLine: { lineStyle: { color: '#1e293b', type: 'dashed' } },
      },
      yAxis: {
        type: 'value',
        name: 'Volume',
        axisLine: { lineStyle: { color: '#334155' } },
        axisLabel: { color: '#64748b' },
        splitLine: { lineStyle: { color: '#1e293b', type: 'dashed' } },
      },
      series: [
        {
          name: 'Calls',
          type: 'scatter',
          data: calls.map(call => ({
            value: [call.strike, call.volume, call.premium * call.volume],
            ...call,
          })),
          symbolSize: function(data: any) {
            return Math.sqrt(data[2]) / 1000 + 8;
          },
          itemStyle: {
            color: '#10b981',
            opacity: 0.8,
          },
        },
        {
          name: 'Puts',
          type: 'scatter',
          data: puts.map(put => ({
            value: [put.strike, put.volume, put.premium * put.volume],
            ...put,
          })),
          symbolSize: function(data: any) {
            return Math.sqrt(data[2]) / 1000 + 8;
          },
          itemStyle: {
            color: '#ef4444',
            opacity: 0.8,
          },
        },
      ],
    };
  }, [optionsData]);

  // Volume by expiry chart
  const volumeByExpiryChart = useMemo(() => {
    const expiryData = optionsData.reduce((acc, option) => {
      if (!acc[option.expiry]) {
        acc[option.expiry] = { calls: 0, puts: 0 };
      }
      acc[option.expiry][option.type === 'call' ? 'calls' : 'puts'] += option.volume;
      return acc;
    }, {} as Record<string, { calls: number; puts: number }>);

    const dates = Object.keys(expiryData).sort();

    return {
      backgroundColor: 'transparent',
      tooltip: {
        trigger: 'axis',
        backgroundColor: 'rgba(0, 0, 0, 0.9)',
        borderColor: '#8b5cf6',
        borderWidth: 1,
        textStyle: { color: '#fff' },
      },
      legend: {
        data: ['Calls', 'Puts'],
        textStyle: { color: '#64748b' },
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '3%',
        containLabel: true,
      },
      xAxis: {
        type: 'category',
        data: dates,
        axisLine: { lineStyle: { color: '#334155' } },
        axisLabel: { color: '#64748b', rotate: 45 },
      },
      yAxis: {
        type: 'value',
        axisLine: { lineStyle: { color: '#334155' } },
        axisLabel: { color: '#64748b' },
        splitLine: { lineStyle: { color: '#1e293b', type: 'dashed' } },
      },
      series: [
        {
          name: 'Calls',
          type: 'bar',
          stack: 'volume',
          data: dates.map(date => expiryData[date].calls),
          itemStyle: { color: '#10b981' },
        },
        {
          name: 'Puts',
          type: 'bar',
          stack: 'volume',
          data: dates.map(date => -expiryData[date].puts),
          itemStyle: { color: '#ef4444' },
        },
      ],
    };
  }, [optionsData]);

  const getSizeColor = (size: string) => {
    switch (size) {
      case 'whale': return 'text-neon-purple bg-neon-purple/10 border-neon-purple/30';
      case 'large': return 'text-neon-blue bg-neon-blue/10 border-neon-blue/30';
      case 'medium': return 'text-orange-600 bg-orange-600/10 border-orange-600/30';
      default: return 'text-muted-foreground bg-muted/10 border-border/30';
    }
  };

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment) {
      case 'bullish': return 'text-green-600';
      case 'bearish': return 'text-red-600';
      default: return 'text-orange-600';
    }
  };

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-8xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-semibold text-foreground mb-2">Options Flow & Smart Money</h1>
            <p className="text-muted-foreground">
              Track institutional activity and unusual options flow
            </p>
          </div>
          
          <div className="flex items-center gap-4">
            <Select value={timeframe} onValueChange={setTimeframe}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1D">1 Day</SelectItem>
                <SelectItem value="1W">1 Week</SelectItem>
                <SelectItem value="1M">1 Month</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Overview Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card className="border">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-green-100">
                    <TrendingUp className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-green-600">425K</p>
                    <p className="text-xs text-muted-foreground">Call Volume</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border border border-red-500/30">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-red-500/20">
                    <TrendingDown className="w-5 h-5 text-red-500" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-red-500">283K</p>
                    <p className="text-xs text-muted-foreground">Put Volume</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border border border-neon-blue/30">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-neon-blue/20">
                    <DollarSign className="w-5 h-5 text-neon-blue" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-neon-blue">$2.8B</p>
                    <p className="text-xs text-muted-foreground">Premium Flow</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border border border-neon-purple/30">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-neon-purple/20">
                    <Users className="w-5 h-5 text-neon-purple" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-neon-purple">47</p>
                    <p className="text-xs text-muted-foreground">Whale Trades</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Main Content */}
        <div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <TabsList className="grid w-full grid-cols-4 border">
              <TabsTrigger value="flow">Options Flow</TabsTrigger>
              <TabsTrigger value="institutional">Institutional</TabsTrigger>
              <TabsTrigger value="darkpool">Dark Pools</TabsTrigger>
              <TabsTrigger value="analysis">Analysis</TabsTrigger>
            </TabsList>

            {/* Options Flow Tab */}
            <TabsContent value="flow" className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Flow Scatter Chart */}
                <Card className="border border-2 border-primary/20">
                  <CardHeader>
                    <CardTitle className="gradient-text">Options Flow Visualization</CardTitle>
                    <CardDescription>Strike vs Volume scatter plot</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="h-80">
                      <ReactEChartsCore
                        echarts={echarts}
                        option={optionsFlowChart}
                        style={{ height: '100%', width: '100%' }}
                      />
                    </div>
                  </CardContent>
                </Card>

                {/* Volume by Expiry */}
                <Card className="border border-2 border-primary/20">
                  <CardHeader>
                    <CardTitle className="gradient-text">Volume by Expiration</CardTitle>
                    <CardDescription>Call/Put volume distribution</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="h-80">
                      <ReactEChartsCore
                        echarts={echarts}
                        option={volumeByExpiryChart}
                        style={{ height: '100%', width: '100%' }}
                      />
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Options Flow Table */}
              <Card className="border border-2 border-primary/20">
                <CardHeader>
                  <div className="flex justify-between items-center">
                    <CardTitle className="gradient-text">Live Options Flow</CardTitle>
                    <div className="flex gap-2">
                      <Select value={filterSize} onValueChange={setFilterSize}>
                        <SelectTrigger className="w-32 border">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Sizes</SelectItem>
                          <SelectItem value="whale">Whale</SelectItem>
                          <SelectItem value="large">Large</SelectItem>
                          <SelectItem value="medium">Medium</SelectItem>
                        </SelectContent>
                      </Select>
                      <Select value={filterType} onValueChange={setFilterType}>
                        <SelectTrigger className="w-24 border">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All</SelectItem>
                          <SelectItem value="call">Calls</SelectItem>
                          <SelectItem value="put">Puts</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {optionsData
                      .filter(option => 
                        (filterSize === 'all' || option.size === filterSize) &&
                        (filterType === 'all' || option.type === filterType)
                      )
                      .map((option, index) => (
                      <div
                        key={option.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.05 * index }}
                        className="grid grid-cols-1 md:grid-cols-6 gap-4 p-4 rounded-2xl bg-card/50 border border-border/30 hover:border-primary/40 transition-all duration-200"
                      >
                        <div className="flex items-center gap-3">
                          <div className={`w-3 h-3 rounded-full ${option.type === 'call' ? 'bg-green-600' : 'bg-red-500'}`} />
                          <div>
                            <p className="font-bold">{option.symbol}</p>
                            <p className="text-sm text-muted-foreground">
                              {option.type.toUpperCase()} ${option.strike}
                            </p>
                          </div>
                        </div>

                        <div className="text-right">
                          <p className="font-bold">{option.volume.toLocaleString()}</p>
                          <p className="text-sm text-muted-foreground">Volume</p>
                        </div>

                        <div className="text-right">
                          <p className="font-bold">${option.premium}</p>
                          <p className="text-sm text-muted-foreground">Premium</p>
                        </div>

                        <div className="text-right">
                          <p className="font-bold">{(option.impliedVolatility * 100).toFixed(1)}%</p>
                          <p className="text-sm text-muted-foreground">IV</p>
                        </div>

                        <div className="flex flex-col gap-1">
                          <Badge className={getSizeColor(option.size)}>
                            {option.size.toUpperCase()}
                          </Badge>
                          <Badge variant="outline" className={`${getSentimentColor(option.sentiment)} border-current`}>
                            {option.sentiment}
                          </Badge>
                        </div>

                        <div className="text-right text-sm text-muted-foreground">
                          <p>{new Date(option.timestamp).toLocaleTimeString()}</p>
                          <p>Exp: {option.expiry}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Institutional Activity Tab */}
            <TabsContent value="institutional" className="space-y-6">
              <Card className="border border-2 border-primary/20">
                <CardHeader>
                  <CardTitle className="gradient-text flex items-center gap-2">
                    <Building className="w-5 h-5" />
                    Institutional Activity
                  </CardTitle>
                  <CardDescription>Recent filings and large block trades</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {institutionalData.map((activity, index) => (
                      <div
                        key={index}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 * index }}
                        className="grid grid-cols-1 md:grid-cols-5 gap-4 p-4 rounded-2xl bg-card/50 border border-border/30"
                      >
                        <div>
                          <p className="font-bold text-lg">{activity.symbol}</p>
                          <p className="text-sm text-muted-foreground">{activity.institution}</p>
                        </div>

                        <div className="flex items-center gap-2">
                          <div className={`w-3 h-3 rounded-full ${activity.action === 'buy' ? 'bg-green-600' : 'bg-red-500'}`} />
                          <p className={`font-bold ${activity.action === 'buy' ? 'text-green-600' : 'text-red-500'}`}>
                            {activity.action.toUpperCase()}
                          </p>
                        </div>

                        <div className="text-right">
                          <p className="font-bold">{activity.shares.toLocaleString()}</p>
                          <p className="text-sm text-muted-foreground">Shares</p>
                        </div>

                        <div className="text-right">
                          <p className="font-bold">${(activity.value / 1000000).toFixed(1)}M</p>
                          <p className="text-sm text-muted-foreground">@ ${activity.price}</p>
                        </div>

                        <div className="flex flex-col items-end gap-1">
                          <Badge className={`${
                            activity.significance === 'high' ? 'text-red-500 bg-red-500/10 border-red-500/30' :
                            activity.significance === 'medium' ? 'text-orange-600 bg-orange-600/10 border-orange-600/30' :
                            'text-muted-foreground bg-muted/10 border-border/30'
                          }`}>
                            {activity.significance.toUpperCase()}
                          </Badge>
                          <Badge variant="outline" className="text-xs">
                            {activity.filingType}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Dark Pool Tab */}
            <TabsContent value="darkpool" className="space-y-6">
              <Card className="border border-2 border-primary/20">
                <CardHeader>
                  <CardTitle className="gradient-text flex items-center gap-2">
                    <Eye className="w-5 h-5" />
                    Dark Pool Activity
                  </CardTitle>
                  <CardDescription>Off-exchange trading patterns</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {darkPoolData.map((activity, index) => (
                      <div
                        key={index}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 * index }}
                        className="grid grid-cols-1 md:grid-cols-4 gap-4 p-4 rounded-2xl bg-card/50 border border-border/30"
                      >
                        <div>
                          <p className="font-bold text-xl">{activity.symbol}</p>
                          <p className="text-sm text-muted-foreground">
                            {new Date(activity.timestamp).toLocaleTimeString()}
                          </p>
                        </div>

                        <div className="text-right">
                          <p className="font-bold">{(activity.volume / 1000000).toFixed(1)}M</p>
                          <p className="text-sm text-muted-foreground">Volume</p>
                        </div>

                        <div className="text-right">
                          <p className="font-bold">{(activity.percentOfFloat * 100).toFixed(2)}%</p>
                          <p className="text-sm text-muted-foreground">of Float</p>
                        </div>

                        <div className="flex items-center justify-end">
                          <Badge className={`${
                            activity.sentiment === 'accumulation' ? 'text-green-600 bg-green-600/10 border-green-600/30' :
                            activity.sentiment === 'distribution' ? 'text-red-500 bg-red-500/10 border-red-500/30' :
                            'text-orange-600 bg-orange-600/10 border-orange-600/30'
                          }`}>
                            {activity.sentiment.toUpperCase()}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Analysis Tab */}
            <TabsContent value="analysis" className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card className="border border-2 border-primary/20">
                  <CardHeader>
                    <CardTitle className="gradient-text">Smart Money Signals</CardTitle>
                    <CardDescription>AI-powered pattern detection</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="p-4 rounded-2xl bg-green-600/10 border border-green-600/30">
                      <div className="flex items-center gap-2 mb-2">
                        <div className="w-3 h-3 rounded-full bg-green-600" />
                        <h3 className="font-bold text-green-600">STRONG BUY SIGNAL</h3>
                      </div>
                      <p className="text-sm">AAPL: Unusual call activity at $185 strike with high IV crush potential</p>
                    </div>
                    
                    <div className="p-4 rounded-2xl bg-orange-600/10 border border-orange-600/30">
                      <div className="flex items-center gap-2 mb-2">
                        <div className="w-3 h-3 rounded-full bg-orange-600" />
                        <h3 className="font-bold text-orange-600">NEUTRAL</h3>
                      </div>
                      <p className="text-sm">MSFT: Balanced call/put flow suggests sideways movement</p>
                    </div>
                    
                    <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/30">
                      <div className="flex items-center gap-2 mb-2">
                        <div className="w-3 h-3 rounded-full bg-red-500" />
                        <h3 className="font-bold text-red-500">CAUTION</h3>
                      </div>
                      <p className="text-sm">TSLA: Heavy put accumulation suggests institutional hedging</p>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border border-2 border-primary/20">
                  <CardHeader>
                    <CardTitle className="gradient-text">Market Structure</CardTitle>
                    <CardDescription>Current market conditions</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex justify-between items-center">
                        <span>Put/Call Ratio</span>
                        <span className="font-bold text-orange-600">0.67</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span>VIX Level</span>
                        <span className="font-bold text-green-600">16.8</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span>Dark Pool %</span>
                        <span className="font-bold text-neon-blue">38.2%</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span>Gamma Exposure</span>
                        <span className="font-bold text-red-500">-$2.1B</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}