"use client"

import React, { useEffect, useRef } from 'react'
import * as echarts from 'echarts'

interface StockData {
  symbol: string
  data: Array<{
    timestamp: string
    price: number // Close price for line charts
    open: number
    high: number
    low: number
    close: number
    volume?: number
  }>
}

interface StockChartProps {
  stockData: StockData[]
  isLoading: boolean
  timeframe: string
  chartType: 'line' | 'candlestick'
  showVolume: boolean
  className?: string
}

export function StockChart({ stockData, isLoading, timeframe, chartType, showVolume, className }: StockChartProps) {
  const chartRef = useRef<HTMLDivElement>(null)
  const chartInstance = useRef<echarts.ECharts>()

  useEffect(() => {
    if (!chartRef.current) return

    // Initialize chart
    chartInstance.current = echarts.init(chartRef.current, 'dark')

    // Handle resize
    const handleResize = () => {
      chartInstance.current?.resize()
    }
    window.addEventListener('resize', handleResize)

    return () => {
      window.removeEventListener('resize', handleResize)
      chartInstance.current?.dispose()
    }
  }, [])

  useEffect(() => {
    if (!chartInstance.current) return

    if (isLoading) {
      chartInstance.current.showLoading('default', {
        text: 'Loading stock data...',
        color: '#10b981',
        textColor: '#ffffff',
        maskColor: 'rgba(0, 0, 0, 0.8)'
      })
      return
    }

    chartInstance.current.hideLoading()

    if (!stockData.length) {
      const option = {
        title: {
          text: 'No Data Available',
          left: 'center',
          top: 'center',
          textStyle: {
            color: '#6b7280',
            fontSize: 18
          }
        },
        backgroundColor: 'transparent'
      }
      chartInstance.current.setOption(option)
      return
    }

    // Prepare series data based on chart type
    const series: any[] = []
    const volumeSeries: any[] = []

    if (chartType === 'candlestick') {
      // For candlestick charts, we can only show one stock at a time for clarity
      if (stockData.length > 0) {
        const stock = stockData[0] // Take the first selected stock
        
        // Candlestick data
        series.push({
          name: stock.symbol,
          type: 'candlestick',
          data: stock.data.map(item => [
            item.timestamp,
            item.open,
            item.close,
            item.low,
            item.high
          ]),
          itemStyle: {
            color: '#00da3c', // Green for bullish candles
            color0: '#ec0000', // Red for bearish candles
            borderColor: '#00da3c',
            borderColor0: '#ec0000',
          },
          emphasis: {
            itemStyle: {
              color: '#00da3c',
              color0: '#ec0000',
              borderColor: '#00da3c',
              borderColor0: '#ec0000',
            }
          }
        })

        // Volume bars if enabled
        if (showVolume && stock.data[0]?.volume) {
          volumeSeries.push({
            name: 'Volume',
            type: 'bar',
            xAxisIndex: 1,
            yAxisIndex: 1,
            data: stock.data.map(item => [item.timestamp, item.volume || 0]),
            itemStyle: {
              color: (params: any) => {
                const dataIndex = params.dataIndex
                const current = stock.data[dataIndex]
                return current.close >= current.open ? 
                  'rgba(0, 218, 60, 0.3)' : // Green for up days
                  'rgba(236, 0, 0, 0.3)'    // Red for down days
              }
            }
          })
        }
      }
    } else {
      // Line charts for multiple stock comparison
      stockData.forEach((stock, index) => {
        series.push({
          name: stock.symbol,
          type: 'line',
          data: stock.data.map(item => [item.timestamp, item.close.toFixed(2)]),
          smooth: true,
          symbol: 'none',
          lineStyle: {
            width: 2
          },
          emphasis: {
            focus: 'series'
          },
          itemStyle: {
            color: getStockColor(index)
          }
        })
      })
    }

    // Combine main series with volume series
    const allSeries = [...series, ...volumeSeries]

    const option = {
      backgroundColor: 'transparent',
      title: {
        text: `${chartType === 'candlestick' ? 'Candlestick Chart' : 'Price Comparison'} (${timeframe})`,
        left: 'center',
        textStyle: {
          color: '#ffffff',
          fontSize: 20,
          fontWeight: '600'
        },
        top: 20
      },
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'cross',
          label: {
            backgroundColor: '#6a7985'
          }
        },
        backgroundColor: 'rgba(30, 41, 59, 0.9)',
        borderColor: '#475569',
        textStyle: {
          color: '#ffffff'
        },
        formatter: (params: any) => {
          const time = new Date(params[0].axisValue).toLocaleString()
          let content = `<div style="margin-bottom: 8px; font-weight: 600;">${time}</div>`
          
          params.forEach((param: any) => {
            if (param.seriesName === 'Volume') {
              content += `
                <div style="display: flex; align-items: center; margin-bottom: 3px;">
                  <span style="display: inline-block; width: 10px; height: 10px; background-color: ${param.color}; margin-right: 8px;"></span>
                  <span style="font-weight: 600;">Volume:</span>
                  <span style="margin-left: 8px; color: #94a3b8;">${(param.value[1] / 1000000).toFixed(2)}M</span>
                </div>
              `
            } else if (chartType === 'candlestick' && param.value.length >= 5) {
              // Candlestick data: [timestamp, open, close, low, high]
              const [, open, close, low, high] = param.value
              const change = close - open
              const changePercent = ((change / open) * 100).toFixed(2)
              const changeColor = change >= 0 ? '#00da3c' : '#ec0000'
              
              content += `
                <div style="margin-bottom: 8px;">
                  <div style="font-weight: 600; color: ${changeColor}; margin-bottom: 4px;">
                    ${param.seriesName} ${change >= 0 ? '▲' : '▼'} ${changePercent}%
                  </div>
                  <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; font-size: 12px;">
                    <div>Open: <span style="color: #94a3b8;">$${open.toFixed(2)}</span></div>
                    <div>Close: <span style="color: ${changeColor};">$${close.toFixed(2)}</span></div>
                    <div>High: <span style="color: #94a3b8;">$${high.toFixed(2)}</span></div>
                    <div>Low: <span style="color: #94a3b8;">$${low.toFixed(2)}</span></div>
                  </div>
                </div>
              `
            } else {
              content += `
                <div style="display: flex; align-items: center; margin-bottom: 3px;">
                  <span style="display: inline-block; width: 10px; height: 10px; background-color: ${param.color}; border-radius: 50%; margin-right: 8px;"></span>
                  <span style="font-weight: 600;">${param.seriesName}:</span>
                  <span style="margin-left: 8px; color: #10b981;">$${param.value[1]}</span>
                </div>
              `
            }
          })
          return content
        }
      },
      legend: {
        orient: 'horizontal',
        left: 'center',
        top: 60,
        textStyle: {
          color: '#ffffff'
        },
        itemStyle: {
          borderWidth: 0
        }
      },
      grid: showVolume && chartType === 'candlestick' ? [
        {
          left: '3%',
          right: '4%',
          top: '15%',
          bottom: '35%',
          containLabel: true
        },
        {
          left: '3%',
          right: '4%',
          top: '70%',
          bottom: '8%',
          containLabel: true
        }
      ] : {
        left: '3%',
        right: '4%',
        bottom: '8%',
        top: '15%',
        containLabel: true
      },
      xAxis: showVolume && chartType === 'candlestick' ? [
        {
          type: 'time',
          gridIndex: 0,
          boundaryGap: false,
          axisLine: { lineStyle: { color: '#475569' } },
          axisTick: { lineStyle: { color: '#475569' } },
          axisLabel: { show: false },
          splitLine: {
            show: true,
            lineStyle: { color: '#334155', type: 'dashed' }
          }
        },
        {
          type: 'time',
          gridIndex: 1,
          boundaryGap: false,
          axisLine: { lineStyle: { color: '#475569' } },
          axisTick: { lineStyle: { color: '#475569' } },
          axisLabel: {
            color: '#94a3b8',
            formatter: (value: string) => {
              const date = new Date(value)
              if (timeframe === '1D') {
                return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
              }
              return date.toLocaleDateString([], { month: 'short', day: 'numeric' })
            }
          },
          splitLine: {
            show: true,
            lineStyle: { color: '#334155', type: 'dashed' }
          }
        }
      ] : {
        type: 'time',
        boundaryGap: chartType === 'candlestick',
        axisLine: { lineStyle: { color: '#475569' } },
        axisTick: { lineStyle: { color: '#475569' } },
        axisLabel: {
          color: '#94a3b8',
          formatter: (value: string) => {
            const date = new Date(value)
            if (timeframe === '1D') {
              return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            }
            return date.toLocaleDateString([], { month: 'short', day: 'numeric' })
          }
        },
        splitLine: {
          show: true,
          lineStyle: { color: '#334155', type: 'dashed' }
        }
      },
      yAxis: showVolume && chartType === 'candlestick' ? [
        {
          type: 'value',
          gridIndex: 0,
          scale: true,
          axisLine: { lineStyle: { color: '#475569' } },
          axisTick: { lineStyle: { color: '#475569' } },
          axisLabel: {
            color: '#94a3b8',
            formatter: (value: number) => `$${value.toFixed(2)}`
          },
          splitLine: {
            lineStyle: { color: '#334155', type: 'dashed' }
          }
        },
        {
          type: 'value',
          gridIndex: 1,
          scale: true,
          axisLine: { lineStyle: { color: '#475569' } },
          axisTick: { lineStyle: { color: '#475569' } },
          axisLabel: {
            color: '#94a3b8',
            formatter: (value: number) => {
              if (value >= 1000000) {
                return `${(value / 1000000).toFixed(1)}M`
              }
              return `${(value / 1000).toFixed(0)}K`
            }
          },
          splitLine: {
            lineStyle: { color: '#334155', type: 'dashed' }
          }
        }
      ] : {
        type: 'value',
        scale: true,
        axisLine: { lineStyle: { color: '#475569' } },
        axisTick: { lineStyle: { color: '#475569' } },
        axisLabel: {
          color: '#94a3b8',
          formatter: (value: number) => `$${value.toFixed(2)}`
        },
        splitLine: {
          lineStyle: { color: '#334155', type: 'dashed' }
        }
      },
      dataZoom: [
        {
          type: 'inside',
          xAxisIndex: 0,
          filterMode: 'none'
        },
        {
          type: 'slider',
          xAxisIndex: 0,
          filterMode: 'none',
          bottom: 20,
          height: 20,
          handleIcon: 'path://M306.1,413c0,2.2-1.8,4-4,4h-59.8c-2.2,0-4-1.8-4-4V200.8c0-2.2,1.8-4,4-4h59.8c2.2,0,4,1.8,4,4V413z',
          handleSize: '80%',
          showDetail: false,
          backgroundColor: '#1e293b',
          fillerColor: 'rgba(16, 185, 129, 0.3)',
          borderColor: '#475569',
          handleStyle: {
            color: '#10b981'
          }
        }
      ],
      series: allSeries,
      animation: true,
      animationDuration: 1000,
      animationEasing: 'cubicOut'
    }

    chartInstance.current.setOption(option, true)
  }, [stockData, isLoading, timeframe, chartType, showVolume])

  return (
    <div className={`w-full h-full min-h-[500px] ${className}`}>
      <div 
        ref={chartRef} 
        className="w-full h-full"
        style={{ minHeight: '500px' }}
      />
    </div>
  )
}

function getStockColor(index: number): string {
  const colors = [
    '#10b981', // green
    '#3b82f6', // blue
    '#f59e0b', // amber
    '#ef4444', // red
    '#8b5cf6', // violet
    '#06b6d4', // cyan
    '#f97316', // orange
    '#ec4899', // pink
    '#84cc16', // lime
    '#6366f1', // indigo
  ]
  return colors[index % colors.length]
}