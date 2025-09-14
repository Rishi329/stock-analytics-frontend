'use client';

import { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import ReactEChartsCore from 'echarts-for-react/lib/core';
import * as echarts from 'echarts/core';
import {
  LineChart,
  BarChart,
  PieChart,
  ScatterChart,
  CandlestickChart,
  RadarChart,
} from 'echarts/charts';
import {
  TitleComponent,
  TooltipComponent,
  GridComponent,
  LegendComponent,
  DataZoomComponent,
  ToolboxComponent,
} from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';
import {
  TrendingUp,
  TrendingDown,
  Activity,
  BarChart3,
  PieChart as PieChartIcon,
  Target,
  Zap,
  Brain,
  Rocket,
  Eye,
  Filter,
  Calendar,
  Download,
  Share,
  RefreshCw,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';

// Register ECharts components
echarts.use([
  LineChart,
  BarChart,
  PieChart,
  ScatterChart,
  CandlestickChart,
  RadarChart,
  TitleComponent,
  TooltipComponent,
  GridComponent,
  LegendComponent,
  DataZoomComponent,
  ToolboxComponent,
  CanvasRenderer,
]);

interface AnalyticsData {
  performance: {
    totalReturn: number;
    sharpeRatio: number;
    volatility: number;
    maxDrawdown: number;
    beta: number;
    alpha: number;
  };
  portfolio: {
    totalValue: number;
    dailyPnL: number;
    positions: Array<{
      symbol: string;
      value: number;
      weight: number;
      pnl: number;
      change: number;
    }>;
  };
  riskMetrics: {
    var95: number;
    var99: number;
    expectedShortfall: number;
    correlationMatrix: number[][];
  };
}

export default function AdvancedAnalytics() {
  const [timeRange, setTimeRange] = useState('1M');
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(false);
  
  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6 } }
  };
  const [data, setData] = useState<AnalyticsData>({
    performance: {
      totalReturn: 23.5,
      sharpeRatio: 1.8,
      volatility: 15.2,
      maxDrawdown: -8.3,
      beta: 1.2,
      alpha: 5.7,
    },
    portfolio: {
      totalValue: 125430.50,
      dailyPnL: 1250.75,
      positions: [
        { symbol: 'AAPL', value: 35000, weight: 27.8, pnl: 2340, change: 2.3 },
        { symbol: 'GOOGL', value: 28000, weight: 22.3, pnl: 1890, change: 1.8 },
        { symbol: 'MSFT', value: 25000, weight: 19.9, pnl: -340, change: -0.8 },
        { symbol: 'TSLA', value: 20000, weight: 15.9, pnl: 4500, change: 5.2 },
        { symbol: 'NVDA', value: 17430.50, weight: 13.9, pnl: 3200, change: 4.1 },
      ],
    },
    riskMetrics: {
      var95: -2.8,
      var99: -4.2,
      expectedShortfall: -5.1,
      correlationMatrix: [
        [1.0, 0.7, 0.8, 0.3, 0.6],
        [0.7, 1.0, 0.6, 0.4, 0.5],
        [0.8, 0.6, 1.0, 0.2, 0.7],
        [0.3, 0.4, 0.2, 1.0, 0.8],
        [0.6, 0.5, 0.7, 0.8, 1.0],
      ],
    },
  });

  // Performance Chart
  const performanceChartOption = useMemo(() => ({
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(0, 0, 0, 0.8)',
      borderColor: '#4c1d95',
      borderWidth: 1,
      textStyle: { color: '#fff' },
    },
    legend: {
      data: ['Portfolio', 'S&P 500', 'NASDAQ'],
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
      boundaryGap: false,
      data: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
      axisLine: { lineStyle: { color: '#334155' } },
      axisLabel: { color: '#64748b' },
    },
    yAxis: {
      type: 'value',
      axisLine: { lineStyle: { color: '#334155' } },
      axisLabel: { color: '#64748b', formatter: '{value}%' },
      splitLine: { lineStyle: { color: '#1e293b', type: 'dashed' } },
    },
    series: [
      {
        name: 'Portfolio',
        type: 'line',
        smooth: true,
        lineStyle: {
          width: 3,
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#8b5cf6' },
            { offset: 1, color: '#ec4899' },
          ]),
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(139, 92, 246, 0.3)' },
            { offset: 1, color: 'rgba(236, 72, 153, 0.1)' },
          ]),
        },
        data: [0, 2.3, 4.1, 3.8, 6.2, 8.9, 12.4, 15.2, 18.7, 21.3, 19.8, 23.5],
      },
      {
        name: 'S&P 500',
        type: 'line',
        smooth: true,
        lineStyle: { color: '#06b6d4', width: 2 },
        data: [0, 1.2, 2.8, 1.9, 4.1, 5.7, 7.3, 8.9, 10.2, 11.8, 9.4, 12.1],
      },
      {
        name: 'NASDAQ',
        type: 'line',
        smooth: true,
        lineStyle: { color: '#10b981', width: 2 },
        data: [0, 1.8, 3.2, 2.1, 5.3, 7.1, 9.8, 12.4, 14.1, 16.7, 13.2, 18.3],
      },
    ],
  }), []);

  // Portfolio Distribution Chart
  const portfolioChartOption = useMemo(() => ({
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b}: ${c} ({d}%)',
      backgroundColor: 'rgba(0, 0, 0, 0.8)',
      borderColor: '#4c1d95',
      borderWidth: 1,
      textStyle: { color: '#fff' },
    },
    legend: {
      orient: 'vertical',
      left: 'left',
      textStyle: { color: '#64748b' },
    },
    series: [
      {
        name: 'Portfolio Distribution',
        type: 'pie',
        radius: ['50%', '70%'],
        center: ['60%', '50%'],
        data: data.portfolio.positions.map((pos, index) => ({
          value: pos.value,
          name: pos.symbol,
          itemStyle: {
            color: [
              '#8b5cf6',
              '#ec4899',
              '#06b6d4',
              '#10b981',
              '#f59e0b',
            ][index],
          },
        })),
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)',
          },
        },
        label: {
          show: false,
        },
        labelLine: {
          show: false,
        },
      },
    ],
  }), [data.portfolio.positions]);

  // Risk-Return Scatter Chart
  const riskReturnOption = useMemo(() => ({
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'item',
      formatter: function(params: any) {
        return `${params.data[3]}<br/>Risk: ${params.data[0]}%<br/>Return: ${params.data[1]}%`;
      },
      backgroundColor: 'rgba(0, 0, 0, 0.8)',
      borderColor: '#4c1d95',
      borderWidth: 1,
      textStyle: { color: '#fff' },
    },
    grid: {
      left: '10%',
      right: '10%',
      bottom: '15%',
      top: '15%',
      containLabel: true,
    },
    xAxis: {
      name: 'Risk (Volatility %)',
      nameLocation: 'middle',
      nameGap: 30,
      type: 'value',
      axisLine: { lineStyle: { color: '#334155' } },
      axisLabel: { color: '#64748b' },
      splitLine: { lineStyle: { color: '#1e293b', type: 'dashed' } },
    },
    yAxis: {
      name: 'Return %',
      nameLocation: 'middle',
      nameGap: 40,
      type: 'value',
      axisLine: { lineStyle: { color: '#334155' } },
      axisLabel: { color: '#64748b' },
      splitLine: { lineStyle: { color: '#1e293b', type: 'dashed' } },
    },
    series: [
      {
        type: 'scatter',
        symbolSize: function(data: any) {
          return Math.sqrt(data[2]) * 2;
        },
        itemStyle: {
          color: function(params: any) {
            const colors = ['#8b5cf6', '#ec4899', '#06b6d4', '#10b981', '#f59e0b'];
            return colors[params.dataIndex % colors.length];
          },
          opacity: 0.8,
        },
        data: [
          [12.5, 18.2, 35000, 'AAPL'],
          [15.8, 22.7, 28000, 'GOOGL'],
          [11.2, 16.4, 25000, 'MSFT'],
          [28.4, 35.1, 20000, 'TSLA'],
          [22.1, 28.9, 17430.50, 'NVDA'],
        ],
      },
    ],
  }), []);

  // Heatmap for correlation
  const correlationOption = useMemo(() => {
    const symbols = ['AAPL', 'GOOGL', 'MSFT', 'TSLA', 'NVDA'];
    const correlationData = [];
    
    for (let i = 0; i < symbols.length; i++) {
      for (let j = 0; j < symbols.length; j++) {
        correlationData.push([i, j, data.riskMetrics.correlationMatrix[i][j]]);
      }
    }

    return {
      backgroundColor: 'transparent',
      tooltip: {
        position: 'top',
        formatter: function(params: any) {
          return `${symbols[params.data[1]]} vs ${symbols[params.data[0]]}<br/>Correlation: ${params.data[2].toFixed(3)}`;
        },
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        borderColor: '#4c1d95',
        borderWidth: 1,
        textStyle: { color: '#fff' },
      },
      grid: {
        height: '50%',
        top: '10%',
      },
      xAxis: {
        type: 'category',
        data: symbols,
        splitArea: {
          show: true,
        },
        axisLabel: { color: '#64748b' },
      },
      yAxis: {
        type: 'category',
        data: symbols,
        splitArea: {
          show: true,
        },
        axisLabel: { color: '#64748b' },
      },
      visualMap: {
        min: -1,
        max: 1,
        calculable: true,
        orient: 'horizontal',
        left: 'center',
        bottom: '5%',
        inRange: {
          color: ['#3b82f6', '#ffffff', '#ef4444'],
        },
        textStyle: { color: '#64748b' },
      },
      series: [
        {
          name: 'Correlation',
          type: 'heatmap',
          data: correlationData,
          label: {
            show: true,
            formatter: function(params: any) {
              return params.data[2].toFixed(2);
            },
            color: '#000',
          },
          emphasis: {
            itemStyle: {
              shadowBlur: 10,
              shadowColor: 'rgba(0, 0, 0, 0.5)',
            },
          },
        },
      ],
    };
  }, [data.riskMetrics.correlationMatrix]);

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-8xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-semibold text-foreground mb-2">Advanced Analytics</h1>
            <p className="text-muted-foreground">
              Portfolio performance and risk management
            </p>
          </div>
          
          <div className="flex items-center gap-4">
            <Select value={timeRange} onValueChange={setTimeRange}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1W">1 Week</SelectItem>
                <SelectItem value="1M">1 Month</SelectItem>
                <SelectItem value="3M">3 Months</SelectItem>
                <SelectItem value="1Y">1 Year</SelectItem>
              </SelectContent>
            </Select>
            
            <div className="flex gap-2">
              <Button variant="outline" size="icon">
                <RefreshCw className="w-4 h-4" />
              </Button>
              <Button variant="outline" size="icon">
                <Download className="w-4 h-4" />
              </Button>
              <Button variant="outline" size="icon">
                <Share className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>

        {/* Key Metrics */}
        <motion.div variants={cardVariants}>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {[
              { 
                label: 'Total Return', 
                value: `${data.performance.totalReturn}%`, 
                icon: TrendingUp, 
                color: 'neon-green',
                trend: 'up'
              },
              { 
                label: 'Sharpe Ratio', 
                value: data.performance.sharpeRatio.toFixed(2), 
                icon: Target, 
                color: 'neon-blue',
                trend: 'up'
              },
              { 
                label: 'Volatility', 
                value: `${data.performance.volatility}%`, 
                icon: Activity, 
                color: 'neon-yellow',
                trend: 'neutral'
              },
              { 
                label: 'Max Drawdown', 
                value: `${data.performance.maxDrawdown}%`, 
                icon: TrendingDown, 
                color: 'destructive',
                trend: 'down'
              },
              { 
                label: 'Alpha', 
                value: `${data.performance.alpha}%`, 
                icon: Zap, 
                color: 'neon-pink',
                trend: 'up'
              },
              { 
                label: 'Beta', 
                value: data.performance.beta.toFixed(2), 
                icon: Brain, 
                color: 'neon-purple',
                trend: 'neutral'
              },
            ].map((metric, index) => {
              const Icon = metric.icon;
              return (
                <motion.div
                  key={metric.label}
                  whileHover={{ scale: 1.02, y: -2 }}
                  className="group"
                >
                  <Card className="glass-card border-2 hover:border-primary/40 transition-all duration-300 h-full">
                    <CardContent className="p-4">
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-xl bg-${metric.color}/20 text-${metric.color} group-hover:scale-110 transition-transform`}>
                          <Icon className="w-5 h-5" />
                        </div>
                        <div className="flex-1">
                          <p className="text-2xl font-bold">{metric.value}</p>
                          <p className="text-xs text-muted-foreground">{metric.label}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        {/* Main Charts */}
        <motion.div variants={cardVariants}>
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <TabsList className="grid w-full grid-cols-4 glass-card">
              <TabsTrigger value="overview" className="flex items-center gap-2">
                <Eye className="w-4 h-4" />
                Overview
              </TabsTrigger>
              <TabsTrigger value="performance" className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4" />
                Performance
              </TabsTrigger>
              <TabsTrigger value="portfolio" className="flex items-center gap-2">
                <PieChartIcon className="w-4 h-4" />
                Portfolio
              </TabsTrigger>
              <TabsTrigger value="risk" className="flex items-center gap-2">
                <Target className="w-4 h-4" />
                Risk Analysis
              </TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card className="glass-card">
                  <CardHeader>
                    <CardTitle className="gradient-text">Portfolio Performance</CardTitle>
                    <CardDescription>Your returns vs market benchmarks</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="h-80">
                      <ReactEChartsCore
                        echarts={echarts}
                        option={performanceChartOption}
                        style={{ height: '100%', width: '100%' }}
                      />
                    </div>
                  </CardContent>
                </Card>

                <Card className="glass-card">
                  <CardHeader>
                    <CardTitle className="gradient-text">Top Holdings</CardTitle>
                    <CardDescription>Your largest positions by value</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {data.portfolio.positions.map((position) => (
                        <div key={position.symbol} className="flex items-center justify-between p-3 rounded-xl bg-card/50">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                              <span className="font-bold text-sm">{position.symbol}</span>
                            </div>
                            <div>
                              <p className="font-medium">{position.symbol}</p>
                              <p className="text-sm text-muted-foreground">{position.weight}% of portfolio</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-medium">${position.value.toLocaleString()}</p>
                            <p className={`text-sm ${position.change >= 0 ? 'text-neon-green' : 'text-destructive'}`}>
                              {position.change >= 0 ? '+' : ''}{position.change}%
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="performance" className="space-y-6">
              <Card className="glass-card">
                <CardHeader>
                  <CardTitle className="gradient-text">Performance Analysis</CardTitle>
                  <CardDescription>Detailed performance metrics and comparisons</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-96">
                    <ReactEChartsCore
                      echarts={echarts}
                      option={performanceChartOption}
                      style={{ height: '100%', width: '100%' }}
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="portfolio" className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card className="glass-card">
                  <CardHeader>
                    <CardTitle className="gradient-text">Asset Allocation</CardTitle>
                    <CardDescription>Portfolio distribution by holdings</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="h-80">
                      <ReactEChartsCore
                        echarts={echarts}
                        option={portfolioChartOption}
                        style={{ height: '100%', width: '100%' }}
                      />
                    </div>
                  </CardContent>
                </Card>

                <Card className="glass-card">
                  <CardHeader>
                    <CardTitle className="gradient-text">Risk-Return Analysis</CardTitle>
                    <CardDescription>Risk vs return scatter plot</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="h-80">
                      <ReactEChartsCore
                        echarts={echarts}
                        option={riskReturnOption}
                        style={{ height: '100%', width: '100%' }}
                      />
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="risk" className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card className="glass-card">
                  <CardHeader>
                    <CardTitle className="gradient-text">Correlation Matrix</CardTitle>
                    <CardDescription>Asset correlation heatmap</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="h-80">
                      <ReactEChartsCore
                        echarts={echarts}
                        option={correlationOption}
                        style={{ height: '100%', width: '100%' }}
                      />
                    </div>
                  </CardContent>
                </Card>

                <Card className="glass-card">
                  <CardHeader>
                    <CardTitle className="gradient-text">Risk Metrics</CardTitle>
                    <CardDescription>Value at Risk and other risk measures</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="space-y-4">
                      {[
                        { label: 'VaR (95%)', value: `${data.riskMetrics.var95}%`, desc: 'Maximum expected loss at 95% confidence' },
                        { label: 'VaR (99%)', value: `${data.riskMetrics.var99}%`, desc: 'Maximum expected loss at 99% confidence' },
                        { label: 'Expected Shortfall', value: `${data.riskMetrics.expectedShortfall}%`, desc: 'Average loss beyond VaR threshold' },
                      ].map((metric) => (
                        <div key={metric.label} className="p-4 rounded-xl bg-card/50 border border-border/50">
                          <div className="flex items-center justify-between mb-2">
                            <h3 className="font-medium">{metric.label}</h3>
                            <Badge variant="outline" className="text-destructive">
                              {metric.value}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">{metric.desc}</p>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </motion.div>
      </div>
    </motion.div>
  );
}