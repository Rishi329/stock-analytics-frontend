'use client';

import { useState, useEffect, useMemo } from 'react';
import ReactEChartsCore from 'echarts-for-react/lib/core';
import * as echarts from 'echarts/core';
import {
  LineChart,
  BarChart,
  CandlestickChart,
} from 'echarts/charts';
import {
  TitleComponent,
  TooltipComponent,
  GridComponent,
  LegendComponent,
  DataZoomComponent,
  ToolboxComponent,
  MarkLineComponent,
  MarkPointComponent,
} from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';
import {
  TrendingUp,
  TrendingDown,
  BarChart3,
  Activity,
  Eye,
  Settings,
  Zap,
  Target,
  Brain,
  AlertTriangle,
  CheckCircle,
  ArrowUp,
  ArrowDown,
  DollarSign,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

// Register ECharts components
echarts.use([
  LineChart,
  BarChart,
  CandlestickChart,
  TitleComponent,
  TooltipComponent,
  GridComponent,
  LegendComponent,
  DataZoomComponent,
  ToolboxComponent,
  MarkLineComponent,
  MarkPointComponent,
  CanvasRenderer,
]);

interface CandlestickData {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

interface TechnicalIndicator {
  name: string;
  value: number;
  signal: 'buy' | 'sell' | 'hold';
  strength: number; // 0-100
}

interface StockAnalysis {
  symbol: string;
  price: number;
  change: number;
  volume: number;
  marketCap: number;
  pe: number;
  indicators: TechnicalIndicator[];
  candlestickData: CandlestickData[];
  support: number[];
  resistance: number[];
  news: Array<{
    title: string;
    sentiment: 'positive' | 'negative' | 'neutral';
    impact: number;
  }>;
}

export default function TechnicalAnalysis() {
  const [selectedSymbol, setSelectedSymbol] = useState('AAPL');
  const [timeframe, setTimeframe] = useState('1D');
  const [indicators, setIndicators] = useState({
    ma: true,
    rsi: true,
    macd: true,
    bollinger: true,
    volume: true,
  });
  
  const [stockData, setStockData] = useState<StockAnalysis>({
    symbol: 'AAPL',
    price: 182.52,
    change: 2.34,
    volume: 45234567,
    marketCap: 2800000000000,
    pe: 28.5,
    indicators: [
      { name: 'RSI (14)', value: 65.8, signal: 'hold', strength: 60 },
      { name: 'MACD', value: 1.23, signal: 'buy', strength: 75 },
      { name: 'Moving Average', value: 180.45, signal: 'buy', strength: 80 },
      { name: 'Bollinger Bands', value: 0.85, signal: 'hold', strength: 55 },
      { name: 'Stochastic', value: 72.3, signal: 'sell', strength: 45 },
      { name: 'Williams %R', value: -28.5, signal: 'buy', strength: 70 },
    ],
    support: [175.50, 172.80, 168.90],
    resistance: [185.20, 188.70, 192.40],
    candlestickData: generateCandlestickData(),
    news: [
      { title: 'Strong Q4 earnings beat expectations', sentiment: 'positive', impact: 85 },
      { title: 'New product launch delayed', sentiment: 'negative', impact: -45 },
      { title: 'Analyst upgrade to buy rating', sentiment: 'positive', impact: 70 },
    ],
  });

  // Generate sample candlestick data
  function generateCandlestickData(): CandlestickData[] {
    const data: CandlestickData[] = [];
    let price = 175;
    
    for (let i = 0; i < 100; i++) {
      const date = new Date();
      date.setDate(date.getDate() - (100 - i));
      
      const open = price + (Math.random() - 0.5) * 4;
      const close = open + (Math.random() - 0.5) * 6;
      const high = Math.max(open, close) + Math.random() * 3;
      const low = Math.min(open, close) - Math.random() * 3;
      const volume = Math.floor(Math.random() * 50000000) + 10000000;
      
      data.push({
        date: date.toISOString().split('T')[0],
        open: Math.round(open * 100) / 100,
        high: Math.round(high * 100) / 100,
        low: Math.round(low * 100) / 100,
        close: Math.round(close * 100) / 100,
        volume,
      });
      
      price = close;
    }
    
    return data;
  }

  // Calculate moving average
  const calculateMA = (data: CandlestickData[], period: number) => {
    const ma = [];
    for (let i = period - 1; i < data.length; i++) {
      const sum = data.slice(i - period + 1, i + 1).reduce((acc, item) => acc + item.close, 0);
      ma.push([data[i].date, (sum / period).toFixed(2)]);
    }
    return ma;
  };

  // Calculate RSI
  const calculateRSI = (data: CandlestickData[], period: number = 14) => {
    const rsi = [];
    const gains = [];
    const losses = [];
    
    for (let i = 1; i < data.length; i++) {
      const change = data[i].close - data[i - 1].close;
      gains.push(change > 0 ? change : 0);
      losses.push(change < 0 ? Math.abs(change) : 0);
      
      if (i >= period) {
        const avgGain = gains.slice(-period).reduce((a, b) => a + b) / period;
        const avgLoss = losses.slice(-period).reduce((a, b) => a + b) / period;
        const rs = avgGain / avgLoss;
        const rsiValue = 100 - (100 / (1 + rs));
        rsi.push([data[i].date, rsiValue.toFixed(2)]);
      }
    }
    
    return rsi;
  };

  // Advanced candlestick chart configuration
  const candlestickOption = useMemo(() => {
    const candlestickData = stockData.candlestickData.map(item => [
      item.date,
      item.open,
      item.close,
      item.low,
      item.high,
      item.volume,
    ]);

    const ma20 = calculateMA(stockData.candlestickData, 20);
    const ma50 = calculateMA(stockData.candlestickData, 50);
    const rsi = calculateRSI(stockData.candlestickData);

    return {
      backgroundColor: 'transparent',
      animation: false,
      legend: {
        data: ['Candlestick', 'MA20', 'MA50', 'Volume'],
        textStyle: { color: '#64748b' },
        top: 10,
      },
      grid: [
        {
          left: '8%',
          right: '8%',
          height: '50%',
        },
        {
          left: '8%',
          right: '8%',
          top: '63%',
          height: '16%',
        },
        {
          left: '8%',
          right: '8%',
          top: '82%',
          height: '16%',
        },
      ],
      xAxis: [
        {
          type: 'category',
          data: stockData.candlestickData.map(item => item.date),
          boundaryGap: false,
          axisLine: { onZero: false, lineStyle: { color: '#334155' } },
          axisLabel: { color: '#64748b' },
          splitLine: { show: false },
          min: 'dataMin',
          max: 'dataMax',
        },
        {
          type: 'category',
          gridIndex: 1,
          data: stockData.candlestickData.map(item => item.date),
          boundaryGap: false,
          axisLine: { onZero: false, lineStyle: { color: '#334155' } },
          axisLabel: { show: false },
          splitLine: { show: false },
          min: 'dataMin',
          max: 'dataMax',
        },
        {
          type: 'category',
          gridIndex: 2,
          data: stockData.candlestickData.map(item => item.date),
          boundaryGap: false,
          axisLine: { onZero: false, lineStyle: { color: '#334155' } },
          axisLabel: { color: '#64748b' },
          splitLine: { show: false },
          min: 'dataMin',
          max: 'dataMax',
        },
      ],
      yAxis: [
        {
          scale: true,
          axisLine: { lineStyle: { color: '#334155' } },
          axisLabel: { color: '#64748b' },
          splitLine: { lineStyle: { color: '#1e293b', type: 'dashed' } },
        },
        {
          scale: true,
          gridIndex: 1,
          splitNumber: 2,
          axisLabel: { show: false },
          axisLine: { show: false },
          axisTick: { show: false },
          splitLine: { show: false },
        },
        {
          scale: true,
          gridIndex: 2,
          splitNumber: 3,
          axisLine: { lineStyle: { color: '#334155' } },
          axisLabel: { color: '#64748b' },
          splitLine: { lineStyle: { color: '#1e293b', type: 'dashed' } },
        },
      ],
      dataZoom: [
        {
          type: 'inside',
          xAxisIndex: [0, 1, 2],
          start: 60,
          end: 100,
        },
        {
          show: true,
          xAxisIndex: [0, 1, 2],
          type: 'slider',
          top: '95%',
          start: 60,
          end: 100,
          handleStyle: { color: '#8b5cf6' },
          fillerColor: 'rgba(139, 92, 246, 0.1)',
        },
      ],
      series: [
        {
          name: 'Candlestick',
          type: 'candlestick',
          data: candlestickData,
          itemStyle: {
            color: '#10b981',
            color0: '#ef4444',
            borderColor: '#10b981',
            borderColor0: '#ef4444',
          },
          markPoint: {
            data: [
              ...stockData.support.map(level => ({
                name: `Support $${level}`,
                coord: [stockData.candlestickData.length - 1, level],
                value: level,
                itemStyle: { color: '#06b6d4' },
              })),
              ...stockData.resistance.map(level => ({
                name: `Resistance $${level}`,
                coord: [stockData.candlestickData.length - 1, level],
                value: level,
                itemStyle: { color: '#f59e0b' },
              })),
            ],
          },
          markLine: {
            silent: true,
            lineStyle: { type: 'dashed', opacity: 0.5 },
            data: [
              ...stockData.support.map(level => ({ yAxis: level, lineStyle: { color: '#06b6d4' } })),
              ...stockData.resistance.map(level => ({ yAxis: level, lineStyle: { color: '#f59e0b' } })),
            ],
          },
        },
        ...(indicators.ma ? [
          {
            name: 'MA20',
            type: 'line',
            data: ma20,
            smooth: true,
            lineStyle: { opacity: 0.8, width: 2, color: '#8b5cf6' },
            showSymbol: false,
          },
          {
            name: 'MA50',
            type: 'line',
            data: ma50,
            smooth: true,
            lineStyle: { opacity: 0.8, width: 2, color: '#ec4899' },
            showSymbol: false,
          },
        ] : []),
        {
          name: 'Volume',
          type: 'bar',
          xAxisIndex: 1,
          yAxisIndex: 1,
          data: stockData.candlestickData.map(item => [item.date, item.volume]),
          itemStyle: {
            color: function(params: any) {
              const dataIndex = params.dataIndex;
              const currentPrice = stockData.candlestickData[dataIndex].close;
              const previousPrice = dataIndex > 0 ? stockData.candlestickData[dataIndex - 1].close : currentPrice;
              return currentPrice >= previousPrice ? '#10b98150' : '#ef444450';
            },
          },
        },
        ...(indicators.rsi ? [{
          name: 'RSI',
          type: 'line',
          xAxisIndex: 2,
          yAxisIndex: 2,
          data: rsi,
          lineStyle: { color: '#f59e0b', width: 2 },
          areaStyle: { color: 'rgba(245, 158, 11, 0.1)' },
          markLine: {
            silent: true,
            data: [
              { yAxis: 70, lineStyle: { color: '#ef4444', type: 'dashed' } },
              { yAxis: 30, lineStyle: { color: '#10b981', type: 'dashed' } },
            ],
          },
        }] : []),
      ],
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'cross',
          lineStyle: { color: '#8b5cf6' },
        },
        backgroundColor: 'rgba(0, 0, 0, 0.9)',
        borderColor: '#8b5cf6',
        borderWidth: 1,
        textStyle: { color: '#fff' },
        formatter: function(params: any) {
          const candleData = params.find((p: any) => p.seriesName === 'Candlestick');
          if (candleData) {
            const data = candleData.data;
            return `
              <div style="padding: 8px;">
                <div style="font-weight: bold; margin-bottom: 4px;">${data[0]}</div>
                <div>Open: $${data[1]}</div>
                <div>High: $${data[4]}</div>
                <div>Low: $${data[3]}</div>
                <div>Close: $${data[2]}</div>
                <div>Volume: ${(data[5] / 1000000).toFixed(1)}M</div>
              </div>
            `;
          }
          return '';
        },
      },
      toolbox: {
        feature: {
          dataZoom: { yAxisIndex: false },
          brush: { type: ['lineX', 'clear'] },
        },
        iconStyle: { borderColor: '#8b5cf6' },
        emphasis: { iconStyle: { borderColor: '#ec4899' } },
      },
    };
  }, [stockData, indicators]);

  const getSignalColor = (signal: string) => {
    switch (signal) {
      case 'buy': return 'text-green-600';
      case 'sell': return 'text-red-600';
      default: return 'text-orange-600';
    }
  };

  const getSignalIcon = (signal: string) => {
    switch (signal) {
      case 'buy': return <ArrowUp className="w-4 h-4" />;
      case 'sell': return <ArrowDown className="w-4 h-4" />;
      default: return <Target className="w-4 h-4" />;
    }
  };

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-8xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-semibold text-foreground mb-2">Technical Analysis</h1>
            <p className="text-muted-foreground">
              Advanced charting and market analysis
            </p>
          </div>
          
          <div className="flex items-center gap-4">
            <Select value={selectedSymbol} onValueChange={setSelectedSymbol}>
              <SelectTrigger className="w-32 glass-card">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="AAPL">AAPL</SelectItem>
                <SelectItem value="GOOGL">GOOGL</SelectItem>
                <SelectItem value="MSFT">MSFT</SelectItem>
                <SelectItem value="TSLA">TSLA</SelectItem>
                <SelectItem value="NVDA">NVDA</SelectItem>
              </SelectContent>
            </Select>
            
            <Select value={timeframe} onValueChange={setTimeframe}>
              <SelectTrigger className="w-24 glass-card">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1m">1m</SelectItem>
                <SelectItem value="5m">5m</SelectItem>
                <SelectItem value="1H">1H</SelectItem>
                <SelectItem value="1D">1D</SelectItem>
                <SelectItem value="1W">1W</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Stock Overview */}
        <Card className="border">
          <CardContent className="p-6">
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
                <div>
                  <p className="text-sm text-muted-foreground">Symbol</p>
                  <p className="text-2xl font-bold">{stockData.symbol}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Price</p>
                  <p className="text-2xl font-bold">${stockData.price}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Change</p>
                  <p className={`text-2xl font-bold flex items-center gap-1 ${stockData.change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {stockData.change >= 0 ? <ArrowUp className="w-5 h-5" /> : <ArrowDown className="w-5 h-5" />}
                    ${Math.abs(stockData.change)}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Volume</p>
                  <p className="text-2xl font-bold">{(stockData.volume / 1000000).toFixed(1)}M</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Market Cap</p>
                  <p className="text-2xl font-bold">${(stockData.marketCap / 1000000000).toFixed(1)}B</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">P/E Ratio</p>
                  <p className="text-2xl font-bold">{stockData.pe}</p>
                </div>
              </div>
            </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Main Chart */}
          <div className="lg:col-span-3">
            <Card className="border h-full">
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle className="text-xl font-semibold">Advanced Chart</CardTitle>
                  <div className="flex items-center gap-4">
                    {Object.entries({
                      ma: 'Moving Averages',
                      rsi: 'RSI',
                      volume: 'Volume',
                      bollinger: 'Bollinger Bands',
                    }).map(([key, label]) => (
                      <div key={key} className="flex items-center gap-2">
                        <Switch
                          checked={indicators[key as keyof typeof indicators]}
                          onCheckedChange={(checked) => 
                            setIndicators(prev => ({ ...prev, [key]: checked }))
                          }
                        />
                        <Label className="text-sm">{label}</Label>
                      </div>
                    ))}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="h-[600px]">
                  <ReactEChartsCore
                    echarts={echarts}
                    option={candlestickOption}
                    style={{ height: '100%', width: '100%' }}
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Technical Indicators Panel */}
          <div className="space-y-6">
            {/* Technical Indicators */}
            <Card className="border">
              <CardHeader>
                <CardTitle className="text-lg font-semibold flex items-center gap-2">
                  <Brain className="w-5 h-5" />
                  Technical Signals
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {stockData.indicators.map((indicator, index) => (
                  <div
                    key={indicator.name}
                    className="p-3 rounded-lg bg-muted/30 border"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-sm">{indicator.name}</span>
                      <Badge variant="outline" className={`${getSignalColor(indicator.signal)} border-current`}>
                        <div className="flex items-center gap-1">
                          {getSignalIcon(indicator.signal)}
                          {indicator.signal.toUpperCase()}
                        </div>
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-lg font-bold">{indicator.value}</span>
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-2 bg-muted rounded-full overflow-hidden">
                          <div
                            className={`h-full transition-all duration-300 ${
                              indicator.strength > 70 ? 'bg-green-500' :
                              indicator.strength > 50 ? 'bg-orange-500' : 'bg-red-500'
                            }`}
                            style={{ width: `${indicator.strength}%` }}
                          />
                        </div>
                        <span className="text-xs text-muted-foreground">{indicator.strength}%</span>
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Support & Resistance */}
            <Card className="border">
              <CardHeader>
                <CardTitle className="text-lg font-semibold flex items-center gap-2">
                  <Target className="w-5 h-5" />
                  Key Levels
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h4 className="font-medium text-blue-600 mb-2">Support Levels</h4>
                  {stockData.support.map((level, index) => (
                    <div key={index} className="flex items-center justify-between p-2 rounded-lg bg-blue-50 border border-blue-200 mb-2">
                      <span className="text-sm">Support {index + 1}</span>
                      <span className="font-bold text-blue-600">${level}</span>
                    </div>
                  ))}
                </div>
                
                <div>
                  <h4 className="font-medium text-orange-600 mb-2">Resistance Levels</h4>
                  {stockData.resistance.map((level, index) => (
                    <div key={index} className="flex items-center justify-between p-2 rounded-lg bg-orange-50 border border-orange-200 mb-2">
                      <span className="text-sm">Resistance {index + 1}</span>
                      <span className="font-bold text-orange-600">${level}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* News & Sentiment */}
            <Card className="border">
              <CardHeader>
                <CardTitle className="text-lg font-semibold flex items-center gap-2">
                  <Activity className="w-5 h-5" />
                  Market Sentiment
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {stockData.news.map((news, index) => (
                  <div
                    key={index}
                    className={`p-3 rounded-lg border ${
                      news.sentiment === 'positive' 
                        ? 'bg-green-50 border-green-200' 
                        : news.sentiment === 'negative'
                        ? 'bg-red-50 border-red-200'
                        : 'bg-orange-50 border-orange-200'
                    }`}
                  >
                    <div className="flex items-start gap-2 mb-2">
                      <div className={`w-3 h-3 rounded-full mt-1 ${
                        news.sentiment === 'positive' ? 'bg-green-500' :
                        news.sentiment === 'negative' ? 'bg-red-500' : 'bg-orange-500'
                      }`} />
                      <p className="text-sm font-medium flex-1">{news.title}</p>
                    </div>
                    <div className="flex items-center justify-between">
                      <Badge variant="outline" className={`text-xs ${
                        news.sentiment === 'positive' ? 'text-green-600 border-green-300' :
                        news.sentiment === 'negative' ? 'text-red-600 border-red-300' :
                        'text-orange-600 border-orange-300'
                      }`}>
                        {news.sentiment}
                      </Badge>
                      <span className={`text-xs font-bold ${
                        news.impact > 0 ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {news.impact > 0 ? '+' : ''}{news.impact}%
                      </span>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}