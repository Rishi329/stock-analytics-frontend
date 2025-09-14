'use client';

import { useEffect, useRef } from 'react';
import * as echarts from 'echarts';
import { StockResponse } from '@/types';

interface StockChartProps {
  data: StockResponse | null;
  loading: boolean;
}

export default function StockChart({ data, loading }: StockChartProps) {
  const chartRef = useRef<HTMLDivElement>(null);
  const chartInstance = useRef<echarts.ECharts | null>(null);

  useEffect(() => {
    if (!chartRef.current) return;

    // Initialize the chart
    if (!chartInstance.current) {
      chartInstance.current = echarts.init(chartRef.current);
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
        text: 'Loading...',
        color: '#3b82f6',
        textColor: '#fff',
        maskColor: 'rgba(0, 0, 0, 0.8)',
      });
      return;
    }

    chartInstance.current.hideLoading();

    // Handle no data state
    if (!data || Object.keys(data).length === 0) {
      chartInstance.current.setOption({
        backgroundColor: 'transparent',
        title: {
          text: 'No data available',
          left: 'center',
          top: 'center',
          textStyle: {
            color: '#9ca3af',
            fontSize: 16,
            fontWeight: 'normal'
          }
        },
        grid: {
          show: false,
        },
      });
      return;
    }

    // Chart colors that match our theme
    const colors = ['#3b82f6', '#f59e0b', '#10b981', '#ef4444', '#8b5cf6', '#f97316'];
    
    // Prepare series data
    const series = Object.entries(data).map(([symbol, stockData], index) => ({
      name: symbol,
      type: 'line',
      showSymbol: false,
      smooth: true,
      lineStyle: {
        width: 2,
        color: colors[index % colors.length],
      },
      areaStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: `${colors[index % colors.length]}40` },
          { offset: 1, color: `${colors[index % colors.length]}10` },
        ]),
      },
      emphasis: {
        focus: 'series',
        itemStyle: {
          color: colors[index % colors.length],
          borderColor: '#fff',
          borderWidth: 2,
        },
      },
      data: stockData.timestamps.map((timestamp, idx) => [
        timestamp,
        stockData.close[idx]
      ]),
    }));

    const option = {
      backgroundColor: 'transparent',
      tooltip: {
        trigger: 'axis',
        backgroundColor: 'rgba(17, 24, 39, 0.95)',
        borderColor: 'rgba(255, 255, 255, 0.1)',
        textStyle: {
          color: '#F9FAFB',
        },
        axisPointer: {
          type: 'line',
          label: {
            backgroundColor: '#1F2937',
            color: '#F9FAFB',
          },
          lineStyle: {
            color: 'rgba(255, 255, 255, 0.1)',
          },
        },
        formatter: function(params: any) {
          let result = `<div class="text-sm font-medium mb-1">${new Date(params[0].value[0]).toLocaleString()}</div>`;
          params.forEach((param: any) => {
            const color = param.color;
            const symbol = param.seriesName;
            const value = param.value[1].toFixed(2);
            const change = getPriceChange(data, symbol, param.dataIndex);
            const isPositive = change >= 0;
            
            result += `
              <div class="flex justify-between items-center py-1">
                <div class="flex items-center">
                  <span class="inline-block w-2 h-2 rounded-full mr-2" style="background-color: ${color}"></span>
                  <span class="font-medium">${symbol}</span>
                </div>
                <div class="text-right">
                  <div class="font-medium">$${value}</div>
                  <div class="text-xs ${isPositive ? 'text-green-500' : 'text-red-500'}">
                    ${isPositive ? '+' : ''}${change.toFixed(2)}%
                  </div>
                </div>
              </div>
            `;
          });
          return `<div class="p-3">${result}</div>`;
        },
      },
      legend: {
        data: Object.keys(data),
        bottom: 10,
        textStyle: {
          color: '#9CA3AF',
          fontSize: 12,
        },
        itemGap: 20,
        itemWidth: 12,
        itemHeight: 8,
        itemStyle: {
          borderWidth: 0,
        },
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '12%',
        top: '15%',
        containLabel: true,
        backgroundColor: 'transparent',
        borderColor: 'transparent',
      },
      xAxis: {
        type: 'time',
        boundaryGap: false,
        axisLine: {
          lineStyle: {
            color: '#374151',
          },
        },
        axisLabel: {
          color: '#9CA3AF',
          fontSize: 12,
          formatter: (value: number) => {
            return new Date(value).toLocaleDateString(undefined, { 
              month: 'short', 
              day: 'numeric' 
            });
          },
        },
        splitLine: {
          show: false,
        },
      },
      yAxis: {
        type: 'value',
        axisLine: {
          show: false,
        },
        axisTick: {
          show: false,
        },
        axisLabel: {
          color: '#9CA3AF',
          fontSize: 12,
          formatter: (value: number) => {
            return `$${value.toFixed(2)}`;
          },
        },
        splitLine: {
          lineStyle: {
            color: '#1F2937',
            type: 'dashed',
          },
        },
      },
      series: series as any[],
      dataZoom: [
        {
          type: 'inside',
          start: 0,
          end: 100,
          zoomOnMouseWheel: 'shift',
        },
        {
          type: 'slider',
          start: 0,
          end: 100,
          height: 20,
          bottom: 40,
          borderColor: 'transparent',
          backgroundColor: 'rgba(31, 41, 55, 0.8)',
          fillerColor: 'rgba(59, 130, 246, 0.2)',
          handleIcon:
            'M10.7,11.9v-1.3H9.3v1.3c-4.9,0.3-8.8,4.4-8.8,9.4c0,5,3.9,9.1,8.8,9.4v1.3h1.3v-1.3c4.9-0.3,8.8-4.4,8.8-9.4C19.5,16.3,15.6,12.2,10.7,11.9z M13.3,24.4H6.7V23h6.6V24.4z M13.3,19.6H6.7v-1.4h6.6V19.6z',
          handleSize: 14,
          handleStyle: {
            color: '#9CA3AF',
            borderColor: 'rgba(255, 255, 255, 0.1)',
            borderWidth: 1,
            shadowBlur: 2,
            shadowColor: 'rgba(0, 0, 0, 0.3)',
            shadowOffsetX: 1,
            shadowOffsetY: 1,
          },
          labelPrecision: 0,
          labelFormatter: (value: number) => {
            return new Date(value).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
          },
          textStyle: {
            color: '#9CA3AF',
            fontSize: 12,
          },
        },
      ],
    };

    chartInstance.current.setOption(option, true);

    const handleResize = () => {
      chartInstance.current?.resize();
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (chartInstance.current) {
        chartInstance.current.dispose();
      }
    };
  }, [data, loading]);

  const getPriceChange = (data: StockResponse | null, symbol: string, index: number) => {
    if (!data || !data[symbol] || !data[symbol].close || data[symbol].close.length < 2) return 0;
    
    const prices = data[symbol].close;
    if (index >= prices.length || index < 1) return 0;
    
    const current = prices[index];
    const previous = prices[index - 1];
    return ((current - previous) / previous) * 100;
  };

  return (
    <div 
      ref={chartRef} 
      className="w-full h-full min-h-[400px]"
    />
  );
}