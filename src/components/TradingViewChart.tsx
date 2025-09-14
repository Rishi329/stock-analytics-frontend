'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import * as echarts from 'echarts';
import { robustStockDataService, HistoricalData } from '@/services/robustStockDataService';
import { 
  ExpandIcon, 
  ShrinkIcon, 
  SettingsIcon, 
  TrendingUpIcon, 
  BarChart3Icon,
  CandlestickChartIcon,
  LineChartIcon,
  ZoomInIcon,
  ZoomOutIcon,
  RefreshCwIcon
} from 'lucide-react';

interface TradingViewChartProps {
  symbol: string;
  initialHeight?: number;
  onSymbolChange?: (symbol: string) => void;
}

type ChartType = 'line' | 'candlestick' | 'bar';
type TimeRange = '1D' | '5D' | '1M' | '3M' | '6M' | '1Y' | '2Y' | '5Y' | 'custom';

export default function TradingViewChart({ 
  symbol, 
  initialHeight = 500,
  onSymbolChange 
}: TradingViewChartProps) {
  const chartRef = useRef<HTMLDivElement>(null);
  const chartInstance = useRef<echarts.ECharts | null>(null);
  const resizeRef = useRef<HTMLDivElement>(null);
  
  const [data, setData] = useState<HistoricalData[]>([]);
  const [loading, setLoading] = useState(false);
  const [chartType, setChartType] = useState<ChartType>('line');
  const [timeRange, setTimeRange] = useState<TimeRange>('1Y');
  const [height, setHeight] = useState(initialHeight);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [showIndicators, setShowIndicators] = useState(false);
  const [customFromDate, setCustomFromDate] = useState<string>('');
  const [customToDate, setCustomToDate] = useState<string>('');

  // Fetch data when symbol or time range changes
  const fetchData = useCallback(async () => {
    if (!symbol) return;

    setLoading(true);
    try {
      let historicalData;
      if (timeRange === 'custom' && customFromDate && customToDate) {
        // Use custom date range
        const response = await fetch(`http://localhost:8000/api/stocks?symbols=${symbol}&range=custom&from_date=${customFromDate}&to_date=${customToDate}`, {
          headers: {
            'Authorization': 'Bearer dev_token'
          }
        });
        const data = await response.json();
        const stockData = data[symbol];

        if (stockData && stockData.timestamps) {
          historicalData = stockData.timestamps.map((timestamp: number, index: number) => ({
            date: new Date(timestamp).toISOString().split('T')[0],
            open: Math.round((stockData.open[index] || 0) * 100) / 100,
            high: Math.round((stockData.high[index] || 0) * 100) / 100,
            low: Math.round((stockData.low[index] || 0) * 100) / 100,
            close: Math.round((stockData.close[index] || 0) * 100) / 100,
            volume: stockData.volume[index] || 0
          }));
        } else {
          historicalData = [];
        }
      } else {
        // Use predefined time range
        historicalData = await robustStockDataService.getHistoricalData(symbol, timeRange);
      }

      // Debug logging
      console.log(`📊 Chart data for ${symbol} (${timeRange}):`, {
        dataLength: historicalData.length,
        sampleData: historicalData.slice(0, 3),
        hasValidData: historicalData.length > 0 && historicalData[0]?.close !== undefined
      });

      setData(historicalData);
    } catch (error) {
      console.error('Error fetching chart data:', error);
      setData([]);
    } finally {
      setLoading(false);
    }
  }, [symbol, timeRange, customFromDate, customToDate]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Handle mouse resize
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    setIsResizing(true);

    const startY = e.clientY;
    const startHeight = height;

    const handleMouseMove = (e: MouseEvent) => {
      const deltaY = e.clientY - startY;
      const newHeight = Math.max(300, Math.min(800, startHeight + deltaY));
      setHeight(newHeight);
    };

    const handleMouseUp = () => {
      setIsResizing(false);
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  }, [height]);

  // Initialize and update chart
  useEffect(() => {
    if (!chartRef.current || !data.length) return;

    if (!chartInstance.current) {
      chartInstance.current = echarts.init(chartRef.current);
    }

    if (loading) {
      chartInstance.current.showLoading({
        text: 'Loading chart data...',
        color: '#3b82f6',
        textColor: '#fff',
        maskColor: 'rgba(0, 0, 0, 0.8)',
      });
      return;
    }

    chartInstance.current.hideLoading();

    // Prepare data based on chart type
    let seriesData: any;
    let seriesConfig: any = {
      name: symbol,
      animationDuration: 1000,
      animationEasing: 'quadraticOut'
    };

    if (chartType === 'candlestick') {
      seriesData = data.map(item => [new Date(item.date).getTime(), item.open, item.close, item.low, item.high, item.volume]);
      seriesConfig = {
        ...seriesConfig,
        type: 'candlestick',
        data: seriesData,
        itemStyle: {
          color: '#26a69a',
          color0: '#ef5350',
          borderColor: '#26a69a',
          borderColor0: '#ef5350'
        }
      };
    } else if (chartType === 'bar') {
      seriesData = data.map(item => [new Date(item.date).getTime(), item.close]);
      seriesConfig = {
        ...seriesConfig,
        type: 'bar',
        data: seriesData,
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#3b82f6' },
            { offset: 1, color: '#1e40af' }
          ])
        }
      };
    } else {
      seriesData = data.map(item => [new Date(item.date).getTime(), item.close]);
      seriesConfig = {
        ...seriesConfig,
        type: 'line',
        data: seriesData,
        smooth: true,
        showSymbol: false,
        lineStyle: {
          width: 2,
          color: '#3b82f6'
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(59, 130, 246, 0.3)' },
            { offset: 1, color: 'rgba(59, 130, 246, 0.1)' }
          ])
        }
      };
    }

    const option = {
      backgroundColor: 'transparent',
      animation: true,
      grid: [
        {
          left: '8%',
          right: '8%',
          top: '5%',
          height: showIndicators ? '60%' : '75%',
          backgroundColor: 'transparent'
        },
        ...(showIndicators ? [{
          left: '8%',
          right: '8%',
          top: '75%',
          height: '18%',
          backgroundColor: 'transparent'
        }] : [])
      ],
      xAxis: [
        {
          type: 'time',
          gridIndex: 0,
          axisLine: { lineStyle: { color: '#374151' } },
          axisLabel: { 
            color: '#9CA3AF',
            fontSize: 11,
            formatter: (value: number) => {
              return new Date(value).toLocaleDateString(undefined, { 
                month: 'short', 
                day: 'numeric' 
              });
            }
          },
          splitLine: { show: false }
        },
        ...(showIndicators ? [{
          type: 'time',
          gridIndex: 1,
          axisLine: { lineStyle: { color: '#374151' } },
          axisLabel: { 
            color: '#9CA3AF',
            fontSize: 11,
            formatter: (value: number) => {
              return new Date(value).toLocaleDateString(undefined, { 
                month: 'short', 
                day: 'numeric' 
              });
            }
          },
          splitLine: { show: false }
        }] : [])
      ],
      yAxis: [
        {
          type: 'value',
          gridIndex: 0,
          scale: true,
          axisLine: { show: false },
          axisTick: { show: false },
          axisLabel: {
            color: '#9CA3AF',
            fontSize: 11,
            formatter: (value: number) => `$${value.toFixed(2)}`
          },
          splitLine: {
            lineStyle: { color: '#1F2937', type: 'dashed' }
          }
        },
        ...(showIndicators ? [{
          type: 'value',
          gridIndex: 1,
          scale: true,
          axisLine: { show: false },
          axisTick: { show: false },
          axisLabel: {
            color: '#9CA3AF',
            fontSize: 11
          },
          splitLine: {
            lineStyle: { color: '#1F2937', type: 'dashed' }
          }
        }] : [])
      ],
      series: [
        seriesConfig,
        ...(showIndicators ? [{
          name: 'Volume',
          type: 'bar',
          xAxisIndex: 1,
          yAxisIndex: 1,
          data: data.map(item => [new Date(item.date).getTime(), item.volume]),
          itemStyle: {
            color: 'rgba(59, 130, 246, 0.6)'
          }
        }] : [])
      ],
      tooltip: {
        trigger: 'axis',
        backgroundColor: 'rgba(17, 24, 39, 0.95)',
        borderColor: '#374151',
        textStyle: { color: '#F9FAFB' },
        axisPointer: {
          type: 'cross',
          label: {
            backgroundColor: '#1F2937',
            color: '#F9FAFB'
          },
          lineStyle: { color: 'rgba(255, 255, 255, 0.2)' }
        },
        formatter: (params: any) => {
          const dataPoint = params[0];
          const date = new Date(dataPoint.value[0]);
          const price = dataPoint.value[1];
          
          if (chartType === 'candlestick') {
            const [, open, close, low, high] = dataPoint.value;
            return `
              <div class="p-2">
                <div class="font-medium mb-2">${symbol} - ${date.toLocaleDateString()}</div>
                <div class="grid grid-cols-2 gap-2 text-sm">
                  <div>Open: $${open.toFixed(2)}</div>
                  <div>Close: $${close.toFixed(2)}</div>
                  <div>High: $${high.toFixed(2)}</div>
                  <div>Low: $${low.toFixed(2)}</div>
                </div>
              </div>
            `;
          }
          
          return `
            <div class="p-2">
              <div class="font-medium">${symbol}</div>
              <div class="text-sm text-gray-300">${date.toLocaleDateString()}</div>
              <div class="text-lg">$${price.toFixed(2)}</div>
            </div>
          `;
        }
      },
      dataZoom: [
        {
          type: 'inside',
          xAxisIndex: [0, 1],
          start: 0,
          end: 100,
          zoomOnMouseWheel: 'shift'
        },
        {
          type: 'slider',
          xAxisIndex: [0, 1],
          start: 0,
          end: 100,
          height: 30,
          bottom: 10,
          backgroundColor: 'rgba(31, 41, 55, 0.8)',
          fillerColor: 'rgba(59, 130, 246, 0.2)',
          borderColor: 'transparent',
          handleStyle: {
            color: '#9CA3AF',
            borderColor: 'rgba(255, 255, 255, 0.1)'
          },
          textStyle: { color: '#9CA3AF' }
        }
      ],
      toolbox: {
        show: true,
        right: 20,
        top: 20,
        feature: {
          dataZoom: {
            yAxisIndex: 'none',
            icon: {
              zoom: 'M13 3a7 7 0 0 0-7 7c0 1.5.5 2.9 1.3 4L3 18.3l1.4 1.4L8.7 15.3A7 7 0 1 0 13 3zm0 12a5 5 0 1 1 0-10 5 5 0 0 1 0 10z',
              back: 'M3 12h18m-9-9l9 9-9 9'
            }
          },
          restore: {},
          saveAsImage: {
            backgroundColor: '#111827',
            pixelRatio: 2
          }
        },
        iconStyle: {
          borderColor: '#9CA3AF'
        },
        emphasis: {
          iconStyle: {
            borderColor: '#3b82f6'
          }
        }
      }
    };

    chartInstance.current.setOption(option, true);

    const handleResize = () => {
      chartInstance.current?.resize();
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, [data, loading, chartType, showIndicators, symbol]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (chartInstance.current) {
        chartInstance.current.dispose();
      }
    };
  }, []);

  // Handle chart resize
  useEffect(() => {
    if (chartInstance.current) {
      chartInstance.current.resize();
    }
  }, [height, isFullscreen]);

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };

  const timeRangeButtons: { value: TimeRange; label: string }[] = [
    { value: '1D', label: '1D' },
    { value: '5D', label: '5D' },
    { value: '1M', label: '1M' },
    { value: '3M', label: '3M' },
    { value: '6M', label: '6M' },
    { value: '1Y', label: '1Y' },
    { value: '2Y', label: '2Y' },
    { value: '5Y', label: '5Y' },
    { value: 'custom', label: 'Custom' }
  ];

  const chartTypeButtons: { value: ChartType; icon: any; label: string }[] = [
    { value: 'line', icon: LineChartIcon, label: 'Line' },
    { value: 'candlestick', icon: CandlestickChartIcon, label: 'Candlestick' },
    { value: 'bar', icon: BarChart3Icon, label: 'Bar' }
  ];

  const containerClass = isFullscreen 
    ? 'fixed inset-0 z-50 bg-gray-900 flex flex-col'
    : 'relative bg-gray-800 rounded-lg border border-gray-700';

  return (
    <div className={containerClass}>
      {/* Header Controls */}
      <div className="flex items-center justify-between p-4 border-b border-gray-700">
        <div className="flex items-center space-x-4">
          <h3 className="text-lg font-semibold text-white">{symbol} Chart</h3>
          
          {/* Time Range Selector */}
          <div className="flex bg-gray-700 rounded-lg p-1">
            {timeRangeButtons.map(({ value, label }) => (
              <button
                key={value}
                onClick={() => setTimeRange(value)}
                className={`px-3 py-1 text-xs font-medium rounded transition-colors ${
                  timeRange === value
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-300 hover:text-white hover:bg-gray-600'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Custom Date Range Picker */}
          {timeRange === 'custom' && (
            <div className="flex items-center space-x-2 ml-4">
              <span className="text-sm text-gray-300">From:</span>
              <input
                type="date"
                value={customFromDate}
                onChange={(e) => setCustomFromDate(e.target.value)}
                className="px-2 py-1 bg-gray-700 border border-gray-600 rounded text-white text-sm"
              />
              <span className="text-sm text-gray-300">To:</span>
              <input
                type="date"
                value={customToDate}
                onChange={(e) => setCustomToDate(e.target.value)}
                className="px-2 py-1 bg-gray-700 border border-gray-600 rounded text-white text-sm"
              />
              <button
                onClick={fetchData}
                disabled={!customFromDate || !customToDate}
                className="px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Apply
              </button>
            </div>
          )}
        </div>

        <div className="flex items-center space-x-2">
          {/* Chart Type Selector */}
          <div className="flex bg-gray-700 rounded-lg p-1">
            {chartTypeButtons.map(({ value, icon: Icon, label }) => (
              <button
                key={value}
                onClick={() => setChartType(value)}
                className={`p-2 rounded transition-colors ${
                  chartType === value
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-300 hover:text-white hover:bg-gray-600'
                }`}
                title={label}
              >
                <Icon className="w-4 h-4" />
              </button>
            ))}
          </div>

          {/* Indicators Toggle */}
          <button
            onClick={() => setShowIndicators(!showIndicators)}
            className={`p-2 rounded transition-colors ${
              showIndicators
                ? 'bg-blue-600 text-white'
                : 'text-gray-300 hover:text-white hover:bg-gray-600'
            }`}
            title="Toggle Indicators"
          >
            <TrendingUpIcon className="w-4 h-4" />
          </button>

          {/* Refresh */}
          <button
            onClick={fetchData}
            className="p-2 text-gray-300 hover:text-white hover:bg-gray-600 rounded transition-colors"
            title="Refresh Data"
          >
            <RefreshCwIcon className="w-4 h-4" />
          </button>

          {/* Fullscreen Toggle */}
          <button
            onClick={toggleFullscreen}
            className="p-2 text-gray-300 hover:text-white hover:bg-gray-600 rounded transition-colors"
            title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
          >
            {isFullscreen ? <ShrinkIcon className="w-4 h-4" /> : <ExpandIcon className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Chart Container */}
      <div 
        className="flex-1 relative"
        style={{ height: isFullscreen ? 'auto' : `${height}px` }}
      >
        <div 
          ref={chartRef} 
          className="w-full h-full"
        />
        
        {/* Resize Handle */}
        {!isFullscreen && (
          <div
            ref={resizeRef}
            onMouseDown={handleMouseDown}
            className={`absolute bottom-0 left-0 right-0 h-2 bg-transparent cursor-ns-resize hover:bg-blue-600 hover:bg-opacity-20 transition-colors ${
              isResizing ? 'bg-blue-600 bg-opacity-30' : ''
            }`}
            title="Drag to resize chart"
          />
        )}
      </div>

      {/* Status Bar */}
      <div className="px-4 py-2 bg-gray-900 border-t border-gray-700 text-xs text-gray-400">
        <div className="flex justify-between items-center">
          <span>Data points: {data.length}</span>
          <span>Source: Yahoo Finance (Backend)</span>
        </div>
      </div>
    </div>
  );
}