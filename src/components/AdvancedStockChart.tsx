'use client';

import { useEffect, useRef, useState } from 'react';
import * as echarts from 'echarts';
import { StockResponse } from '@/types';
import { Button } from './ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { BarChart3, TrendingUp, Activity, Eye } from 'lucide-react';

interface AdvancedStockChartProps {
  data: StockResponse | null;
  loading: boolean;
  timeRange?: string;
}

type ChartType = 'line' | 'candlestick' | 'volume';

export default function AdvancedStockChart({ data, loading, timeRange = '1D' }: AdvancedStockChartProps) {
  const chartRef = useRef<HTMLDivElement>(null);
  const chartInstance = useRef<echarts.ECharts | null>(null);
  const [chartType, setChartType] = useState<ChartType>('candlestick');
  const [selectedSymbol, setSelectedSymbol] = useState<string>('');

  useEffect(() => {
    if (data && Object.keys(data).length > 0 && !selectedSymbol) {
      setSelectedSymbol(Object.keys(data)[0]);
    }
  }, [data, selectedSymbol]);

  useEffect(() => {
    if (!chartRef.current) return;

    // Initialize the chart
    if (!chartInstance.current) {
      chartInstance.current = echarts.init(chartRef.current, 'dark');
      
      // Handle window resize
      const handleResize = () => {
        chartInstance.current?.resize();
      };
      window.addEventListener('resize', handleResize);
      return () => window.removeEventListener('resize', handleResize);
    }

    // Show loading state
    if (loading) {
      chartInstance.current.showLoading({
        text: 'Loading market data...',
        color: '#3b82f6',
        textColor: '#f9fafb',
        maskColor: 'rgba(0, 0, 0, 0.8)',
        zlevel: 0
      });
      return;
    }

    chartInstance.current.hideLoading();

    // Handle no data state
    if (!data || Object.keys(data).length === 0) {
      chartInstance.current.setOption({
        backgroundColor: 'transparent',
        title: {
          text: 'No market data available',
          subtext: 'Please select different symbols or timeframe',
          left: 'center',
          top: 'center',
          textStyle: {
            color: '#9ca3af',
            fontSize: 18,
            fontWeight: 'normal'
          },
          subtextStyle: {
            color: '#6b7280',
            fontSize: 14
          }
        }
      });
      return;
    }

    // Get selected stock data
    const stockData = selectedSymbol && data[selectedSymbol] ? data[selectedSymbol] : Object.values(data)[0];
    if (!stockData || !stockData.timestamps || stockData.timestamps.length === 0) {
      return;
    }

    // Prepare candlestick data using REAL API data
    const candlestickData = stockData.timestamps.map((timestamp, index) => [
      timestamp,
      stockData.open?.[index] || stockData.close[index],
      stockData.close[index],
      stockData.low?.[index] || stockData.close[index],
      stockData.high?.[index] || stockData.close[index],
      stockData.volume?.[index] || 1000000
    ]);

    // Prepare line data
    const lineData = stockData.timestamps.map((timestamp, index) => [
      timestamp,
      stockData.close[index]
    ]);

    // Calculate moving averages
    const calculateMA = (data: number[], period: number) => {
      const result = [];
      for (let i = 0; i < data.length; i++) {
        if (i < period - 1) {
          result.push(null);
        } else {
          const sum = data.slice(i - period + 1, i + 1).reduce((a, b) => a + b, 0);
          result.push(sum / period);
        }
      }
      return result;
    };

    const ma5 = calculateMA(stockData.close, 5);
    const ma20 = calculateMA(stockData.close, 20);
    const ma50 = calculateMA(stockData.close, 50);

    // Chart configuration
    const baseOption = {
      backgroundColor: 'transparent',
      animation: true,
      animationDuration: 800,
      animationEasing: 'cubicOut',
      tooltip: {
        trigger: 'axis',
        backgroundColor: 'rgba(17, 24, 39, 0.95)',
        borderColor: 'rgba(59, 130, 246, 0.3)',
        borderWidth: 1,
        textStyle: {
          color: '#f9fafb',
          fontSize: 12
        },
        padding: [12, 16],
        extraCssText: 'backdrop-filter: blur(8px); border-radius: 8px; box-shadow: 0 8px 32px rgba(0,0,0,0.3);',
        formatter: function(params: any) {
          const data = params[0];
          const timestamp = new Date(data.value[0]);
          const timeStr = timestamp.toLocaleString('en-US', {
            month: 'short',
            day: 'numeric',
            hour: timeRange === '1D' ? '2-digit' : undefined,
            minute: timeRange === '1D' ? '2-digit' : undefined
          });

          if (chartType === 'candlestick' && data.value.length >= 6) {
            const [, open, close, low, high, volume] = data.value;
            const change = close - open;
            const changePercent = ((change / open) * 100);
            const isPositive = change >= 0;
            
            return `
              <div class="font-semibold text-sm mb-2">${selectedSymbol || Object.keys(data)[0]} • ${timeStr}</div>
              <div class="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <div class="text-gray-400">Open</div>
                  <div class="font-medium">$${open.toFixed(2)}</div>
                </div>
                <div>
                  <div class="text-gray-400">Close</div>
                  <div class="font-medium ${isPositive ? 'text-green-400' : 'text-red-400'}">
                    $${close.toFixed(2)}
                  </div>
                </div>
                <div>
                  <div class="text-gray-400">High</div>
                  <div class="font-medium">$${high.toFixed(2)}</div>
                </div>
                <div>
                  <div class="text-gray-400">Low</div>
                  <div class="font-medium">$${low.toFixed(2)}</div>
                </div>
                <div>
                  <div class="text-gray-400">Change</div>
                  <div class="font-medium ${isPositive ? 'text-green-400' : 'text-red-400'}">
                    ${isPositive ? '+' : ''}$${Math.abs(change).toFixed(2)} (${isPositive ? '+' : ''}${changePercent.toFixed(2)}%)
                  </div>
                </div>
                <div>
                  <div class="text-gray-400">Volume</div>
                  <div class="font-medium">${(volume / 1000000).toFixed(1)}M</div>
                </div>
              </div>
            `;
          } else {
            const price = data.value[1];
            return `
              <div class="font-semibold text-sm mb-2">${selectedSymbol || Object.keys(data)[0]} • ${timeStr}</div>
              <div class="font-medium text-lg">$${price.toFixed(2)}</div>
            `;
          }
        }
      },
      legend: {
        data: chartType === 'line' ? ['Price', 'MA5', 'MA20', 'MA50'] : ['Candlesticks', 'MA5', 'MA20'],
        top: 10,
        left: 10,
        textStyle: {
          color: '#9ca3af',
          fontSize: 11
        },
        itemGap: 20,
        itemWidth: 14,
        itemHeight: 8
      },
      grid: [{
        left: '2%',
        right: '2%',
        top: chartType === 'volume' ? '10%' : '15%',
        bottom: chartType === 'volume' ? '60%' : '15%',
        backgroundColor: 'transparent'
      }, {
        left: '2%',
        right: '2%',
        top: '70%',
        bottom: '10%',
        backgroundColor: 'transparent'
      }],
      xAxis: [{
        type: 'time',
        boundaryGap: chartType === 'candlestick',
        axisLine: { lineStyle: { color: '#374151' } },
        axisLabel: {
          color: '#9ca3af',
          fontSize: 11,
          formatter: (value: number) => {
            const date = new Date(value);
            if (timeRange === '1D') {
              return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
            }
            return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
          }
        },
        splitLine: { show: false },
        axisTick: { show: false }
      }, {
        type: 'time',
        gridIndex: 1,
        boundaryGap: chartType === 'candlestick',
        axisLabel: { show: false },
        axisLine: { show: false },
        axisTick: { show: false },
        splitLine: { show: false }
      }],
      yAxis: [{
        type: 'value',
        scale: true,
        position: 'right',
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: {
          color: '#9ca3af',
          fontSize: 11,
          formatter: (value: number) => `$${value.toFixed(2)}`
        },
        splitLine: {
          lineStyle: {
            color: 'rgba(55, 65, 81, 0.5)',
            type: 'dashed'
          }
        }
      }, {
        type: 'value',
        gridIndex: 1,
        scale: true,
        position: 'right',
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: {
          color: '#9ca3af',
          fontSize: 10,
          formatter: (value: number) => `${(value / 1000000).toFixed(0)}M`
        },
        splitLine: { show: false }
      }],
      dataZoom: [{
        type: 'inside',
        xAxisIndex: [0, 1],
        start: 0,
        end: 100,
        zoomOnMouseWheel: 'shift'
      }, {
        type: 'slider',
        xAxisIndex: [0, 1],
        start: 0,
        end: 100,
        height: 25,
        bottom: 5,
        borderColor: 'transparent',
        backgroundColor: 'rgba(31, 41, 55, 0.8)',
        fillerColor: 'rgba(59, 130, 246, 0.2)',
        handleStyle: {
          color: '#3b82f6',
          borderColor: '#1d4ed8'
        },
        textStyle: {
          color: '#9ca3af',
          fontSize: 10
        }
      }],
      series: []
    };

    // Configure series based on chart type
    if (chartType === 'candlestick') {
      baseOption.series = [
        {
          name: 'Candlesticks',
          type: 'candlestick',
          data: candlestickData,
          xAxisIndex: 0,
          yAxisIndex: 0,
          itemStyle: {
            color: '#10b981',
            color0: '#ef4444',
            borderColor: '#059669',
            borderColor0: '#dc2626',
            borderWidth: 1
          },
          emphasis: {
            itemStyle: {
              color: '#34d399',
              color0: '#f87171',
              borderColor: '#047857',
              borderColor0: '#b91c1c',
              borderWidth: 2
            }
          }
        },
        {
          name: 'MA5',
          type: 'line',
          data: stockData.timestamps.map((timestamp, index) => [timestamp, ma5[index]]),
          xAxisIndex: 0,
          yAxisIndex: 0,
          smooth: true,
          showSymbol: false,
          lineStyle: {
            color: '#f59e0b',
            width: 1.5,
            opacity: 0.8
          }
        },
        {
          name: 'MA20',
          type: 'line',
          data: stockData.timestamps.map((timestamp, index) => [timestamp, ma20[index]]),
          xAxisIndex: 0,
          yAxisIndex: 0,
          smooth: true,
          showSymbol: false,
          lineStyle: {
            color: '#8b5cf6',
            width: 1.5,
            opacity: 0.8
          }
        },
        {
          name: 'Volume',
          type: 'bar',
          data: stockData.timestamps.map((timestamp, index) => [timestamp, stockData.volume?.[index] || 1000000]),
          xAxisIndex: 1,
          yAxisIndex: 1,
          itemStyle: {
            color: function(params: any) {
              const dataIndex = params.dataIndex;
              if (dataIndex === 0) return 'rgba(156, 163, 175, 0.5)';
              const current = candlestickData[dataIndex];
              const isUp = current[2] >= current[1]; // close >= open
              return isUp ? 'rgba(16, 185, 129, 0.5)' : 'rgba(239, 68, 68, 0.5)';
            }
          }
        }
      ];
    } else if (chartType === 'line') {
      baseOption.series = [
        {
          name: 'Price',
          type: 'line',
          data: lineData,
          smooth: true,
          showSymbol: false,
          lineStyle: {
            color: '#3b82f6',
            width: 2
          },
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: 'rgba(59, 130, 246, 0.3)' },
              { offset: 1, color: 'rgba(59, 130, 246, 0.05)' }
            ])
          }
        },
        {
          name: 'MA5',
          type: 'line',
          data: stockData.timestamps.map((timestamp, index) => [timestamp, ma5[index]]),
          smooth: true,
          showSymbol: false,
          lineStyle: { color: '#f59e0b', width: 1.5, opacity: 0.8 }
        },
        {
          name: 'MA20',
          type: 'line',
          data: stockData.timestamps.map((timestamp, index) => [timestamp, ma20[index]]),
          smooth: true,
          showSymbol: false,
          lineStyle: { color: '#8b5cf6', width: 1.5, opacity: 0.8 }
        },
        {
          name: 'MA50',
          type: 'line',
          data: stockData.timestamps.map((timestamp, index) => [timestamp, ma50[index]]),
          smooth: true,
          showSymbol: false,
          lineStyle: { color: '#ef4444', width: 1.5, opacity: 0.8 }
        }
      ];
    }

    chartInstance.current.setOption(baseOption, true);

    const handleResize = () => {
      chartInstance.current?.resize();
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, [data, loading, chartType, selectedSymbol, timeRange]);

  useEffect(() => {
    return () => {
      if (chartInstance.current) {
        chartInstance.current.dispose();
      }
    };
  }, []);

  const symbols = data ? Object.keys(data) : [];

  return (
    <div className="w-full h-full">
      {/* Chart Controls */}
      <div className="flex items-center justify-between mb-4 px-2">
        <div className="flex items-center gap-3">
          <Select value={selectedSymbol} onValueChange={setSelectedSymbol}>
            <SelectTrigger className="w-32">
              <SelectValue placeholder="Select symbol" />
            </SelectTrigger>
            <SelectContent>
              {symbols.map((symbol) => (
                <SelectItem key={symbol} value={symbol}>
                  {symbol}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        
        <div className="flex items-center gap-2">
          <Button
            variant={chartType === 'line' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setChartType('line')}
            className="text-xs"
          >
            <TrendingUp className="h-3 w-3 mr-1" />
            Line
          </Button>
          <Button
            variant={chartType === 'candlestick' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setChartType('candlestick')}
            className="text-xs"
          >
            <BarChart3 className="h-3 w-3 mr-1" />
            Candles
          </Button>
        </div>
      </div>

      {/* Chart Container */}
      <div 
        ref={chartRef} 
        className="w-full h-[600px] bg-gradient-to-br from-slate-900/50 to-slate-800/30 rounded-lg border border-slate-700/50"
      />
    </div>
  );
}