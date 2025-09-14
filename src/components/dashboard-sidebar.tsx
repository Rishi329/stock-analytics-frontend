"use client"

import React, { useState } from 'react'
import { Search, X, Plus, Star, TrendingUp, Calendar, Settings, LineChart, ChevronLeft, ChevronRight, Menu } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

const timeFrameOptions = [
  { value: '15m', label: '15 Min', description: '15-min intervals' },
  { value: '30m', label: '30 Min', description: '30-min intervals' },
  { value: '1H', label: '1 Hour', description: 'Hourly data' },
  { value: '4H', label: '4 Hours', description: '4-hour data' },
  { value: '1D', label: '1 Day', description: 'Daily data' },
  { value: '1W', label: '1 Week', description: 'Weekly data' },
  { value: '1M', label: '1 Month', description: 'Monthly data' },
  { value: '3M', label: '3 Months', description: 'Quarterly data' },
  { value: '1Y', label: '1 Year', description: 'Yearly data' },
  { value: 'YTD', label: 'YTD', description: 'Year to date' },
  { value: 'CUSTOM', label: 'Custom', description: 'Date range' },
]

interface DashboardSidebarProps {
  selectedTickers: string[]
  onTickersChange: (tickers: string[]) => void
  selectedTimeframe: string
  onTimeframeChange: (timeframe: string) => void
  customDateRange: { start: string; end: string } | null
  onCustomDateRangeChange: (range: { start: string; end: string } | null) => void
  chartType: 'line' | 'candlestick'
  onChartTypeChange: (type: 'line' | 'candlestick') => void
  showVolume: boolean
  onShowVolumeChange: (show: boolean) => void
  technicalIndicators: string[]
  onTechnicalIndicatorsChange: (indicators: string[]) => void
  isCollapsed: boolean
  onToggleCollapse: () => void
  onFetchData: () => void
  isLoading: boolean
  watchlist: string[]
  onAddToWatchlist: (ticker: string) => void
  onRemoveFromWatchlist: (ticker: string) => void
}

export function DashboardSidebar({
  selectedTickers,
  onTickersChange,
  selectedTimeframe,
  onTimeframeChange,
  customDateRange,
  onCustomDateRangeChange,
  chartType,
  onChartTypeChange,
  showVolume,
  onShowVolumeChange,
  technicalIndicators,
  onTechnicalIndicatorsChange,
  isCollapsed,
  onToggleCollapse,
  onFetchData,
  isLoading,
  watchlist,
  onAddToWatchlist,
  onRemoveFromWatchlist
}: DashboardSidebarProps) {
  const [tickerInput, setTickerInput] = useState('')
  const [showWatchlist, setShowWatchlist] = useState(false)
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')

  const addTicker = () => {
    const ticker = tickerInput.toUpperCase().trim()
    if (ticker && !selectedTickers.includes(ticker)) {
      onTickersChange([...selectedTickers, ticker])
      setTickerInput('')
    }
  }

  const removeTicker = (ticker: string) => {
    onTickersChange(selectedTickers.filter(t => t !== ticker))
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      addTicker()
    }
  }

  const popularStocks = ['AAPL', 'MSFT', 'GOOGL', 'TSLA', 'AMZN', 'META', 'NVDA', 'NFLX']

  const availableIndicators = [
    { id: 'sma20', name: 'SMA(20)', description: '20-day Simple Moving Average' },
    { id: 'sma50', name: 'SMA(50)', description: '50-day Simple Moving Average' },
    { id: 'ema20', name: 'EMA(20)', description: '20-day Exponential Moving Average' },
    { id: 'rsi', name: 'RSI(14)', description: 'Relative Strength Index' },
  ]

  const toggleIndicator = (indicatorId: string) => {
    if (technicalIndicators.includes(indicatorId)) {
      onTechnicalIndicatorsChange(technicalIndicators.filter(id => id !== indicatorId))
    } else {
      onTechnicalIndicatorsChange([...technicalIndicators, indicatorId])
    }
  }

  const handleTimeframeChange = (timeframe: string) => {
    onTimeframeChange(timeframe)
    if (timeframe === 'CUSTOM') {
      // Set default dates if not already set
      if (!startDate) {
        const end = new Date()
        const start = new Date()
        start.setMonth(start.getMonth() - 1) // Default to 1 month ago
        setStartDate(start.toISOString().split('T')[0])
        setEndDate(end.toISOString().split('T')[0])
      }
    } else {
      onCustomDateRangeChange(null)
    }
  }

  const handleCustomDateChange = () => {
    if (startDate && endDate) {
      onCustomDateRangeChange({ start: startDate, end: endDate })
    }
  }

  return (
    <div className={`${isCollapsed ? 'w-16' : 'w-80'} h-full bg-sidebar border-r border-sidebar-border transition-all duration-300 overflow-hidden`}>
      {/* Collapse Toggle */}
      <div className="flex items-center justify-between p-4 border-b border-sidebar-border">
        <div className={`flex items-center gap-2 ${isCollapsed ? 'justify-center' : ''}`}>
          <TrendingUp className="h-6 w-6 text-green-500 flex-shrink-0" />
          {!isCollapsed && <h2 className="text-lg font-semibold text-sidebar-foreground">Stock Analytics</h2>}
        </div>
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={onToggleCollapse}
          className="h-8 w-8 text-sidebar-foreground/70 hover:text-sidebar-foreground flex-shrink-0"
        >
          {isCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </Button>
      </div>

      {/* Scrollable Content */}
      <div className="overflow-y-auto h-full pb-20">
        {/* Collapsed Icons View */}
        {isCollapsed && (
          <div className="p-2 space-y-4">
            <Button variant="ghost" size="icon" className="w-12 h-12 mx-auto block">
              <Search className="h-5 w-5" />
            </Button>
            <Button variant="ghost" size="icon" className="w-12 h-12 mx-auto block">
              <Calendar className="h-5 w-5" />
            </Button>
            <Button variant="ghost" size="icon" className="w-12 h-12 mx-auto block">
              <LineChart className="h-5 w-5" />
            </Button>
            <Button variant="ghost" size="icon" className="w-12 h-12 mx-auto block">
              <Star className="h-5 w-5" />
            </Button>
          </div>
        )}

        {/* Expanded Full View */}
        {!isCollapsed && (
          <>
            {/* Stock Search */}
            <div className="p-4 border-b border-sidebar-border">
              <div className="space-y-2">
                <label className="text-sm font-medium text-sidebar-foreground/70">Add Stock Ticker</label>
                <div className="flex gap-2">
                  <Input
                    placeholder="e.g., AAPL, MSFT"
                    value={tickerInput}
                    onChange={(e) => setTickerInput(e.target.value)}
                    onKeyPress={handleKeyPress}
                    className="bg-sidebar-accent text-sidebar-accent-foreground border-sidebar-border"
                  />
                  <Button 
                    onClick={addTicker} 
                    size="icon"
                    className="bg-sidebar-primary hover:bg-sidebar-primary/90"
                    disabled={!tickerInput.trim()}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>

            {/* Selected Tickers */}
            <div className="p-4 border-b border-sidebar-border">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-medium text-sidebar-foreground/70">Selected Stocks</h3>
                <Badge variant="secondary" className="bg-sidebar-accent text-sidebar-accent-foreground">
                  {selectedTickers.length}
                </Badge>
              </div>
              <div className="space-y-2 max-h-32 overflow-y-auto">
                {selectedTickers.length === 0 ? (
                  <p className="text-sm text-sidebar-foreground/50">No stocks selected</p>
                ) : (
                  selectedTickers.map((ticker) => (
                    <div
                      key={ticker}
                      className="flex items-center justify-between bg-sidebar-accent p-2 rounded-md"
                    >
                      <span className="text-sm font-mono text-sidebar-accent-foreground">{ticker}</span>
                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6 text-sidebar-foreground/70 hover:text-yellow-500"
                          onClick={() => 
                            watchlist.includes(ticker) 
                              ? onRemoveFromWatchlist(ticker)
                              : onAddToWatchlist(ticker)
                          }
                        >
                          <Star className={`h-3 w-3 ${watchlist.includes(ticker) ? 'fill-yellow-500 text-yellow-500' : ''}`} />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6 text-sidebar-foreground/70 hover:text-red-500"
                          onClick={() => removeTicker(ticker)}
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Quick Add Popular Stocks */}
            <div className="p-4 border-b border-sidebar-border">
              <h3 className="text-sm font-medium text-sidebar-foreground/70 mb-3">Popular Stocks</h3>
              <div className="grid grid-cols-2 gap-2">
                {popularStocks.map((ticker) => (
                  <Button
                    key={ticker}
                    variant="outline"
                    size="sm"
                    className="text-xs bg-sidebar hover:bg-sidebar-accent border-sidebar-border"
                    onClick={() => {
                      if (!selectedTickers.includes(ticker)) {
                        onTickersChange([...selectedTickers, ticker])
                      }
                    }}
                    disabled={selectedTickers.includes(ticker)}
                  >
                    {ticker}
                  </Button>
                ))}
              </div>
            </div>

            {/* Chart Type Selection */}
            <div className="p-4 border-b border-sidebar-border">
              <h3 className="text-sm font-medium text-sidebar-foreground/70 mb-3">Chart Type</h3>
              <div className="grid grid-cols-2 gap-2">
                <Button
                  variant={chartType === 'line' ? "default" : "outline"}
                  size="sm"
                  className={`text-xs h-auto p-3 flex-col ${
                    chartType === 'line'
                      ? "bg-sidebar-primary text-sidebar-primary-foreground"
                      : "bg-sidebar hover:bg-sidebar-accent border-sidebar-border"
                  }`}
                  onClick={() => onChartTypeChange('line')}
                >
                  <span className="font-medium">Line Chart</span>
                  <span className="text-xs opacity-70">Multi-stock</span>
                </Button>
                <Button
                  variant={chartType === 'candlestick' ? "default" : "outline"}
                  size="sm"
                  className={`text-xs h-auto p-3 flex-col ${
                    chartType === 'candlestick'
                      ? "bg-sidebar-primary text-sidebar-primary-foreground"
                      : "bg-sidebar hover:bg-sidebar-accent border-sidebar-border"
                  }`}
                  onClick={() => onChartTypeChange('candlestick')}
                >
                  <span className="font-medium">Candlestick</span>
                  <span className="text-xs opacity-70">OHLC data</span>
                </Button>
              </div>
              
              {/* Volume Toggle */}
              {chartType === 'candlestick' && (
                <div className="mt-3">
                  <Button
                    variant={showVolume ? "default" : "outline"}
                    size="sm"
                    className={`w-full text-xs ${
                      showVolume
                        ? "bg-sidebar-accent text-sidebar-accent-foreground"
                        : "bg-sidebar hover:bg-sidebar-accent border-sidebar-border"
                    }`}
                    onClick={() => onShowVolumeChange(!showVolume)}
                  >
                    {showVolume ? '✓' : '○'} Show Volume Bars
                  </Button>
                </div>
              )}
              
              {chartType === 'candlestick' && selectedTickers.length > 1 && (
                <div className="mt-2 p-2 bg-yellow-600/20 rounded-md">
                  <p className="text-xs text-yellow-200">
                    Candlestick shows first selected stock: {selectedTickers[0]}
                  </p>
                </div>
              )}
            </div>

            {/* Timeframe Selection */}
            <div className="p-4 border-b border-sidebar-border">
              <h3 className="text-sm font-medium text-sidebar-foreground/70 mb-3">Timeframe</h3>
              <div className="grid grid-cols-2 gap-2">
                {timeFrameOptions.map((option) => (
                  <Button
                    key={option.value}
                    variant={selectedTimeframe === option.value ? "default" : "outline"}
                    size="sm"
                    className={`text-xs h-auto p-2 flex-col ${
                      selectedTimeframe === option.value
                        ? "bg-sidebar-primary text-sidebar-primary-foreground"
                        : "bg-sidebar hover:bg-sidebar-accent border-sidebar-border"
                    }`}
                    onClick={() => handleTimeframeChange(option.value)}
                  >
                    <span className="font-medium">{option.label}</span>
                    <span className="text-xs opacity-70">{option.description}</span>
                  </Button>
                ))}
              </div>
              
              {/* Custom Date Range */}
              {selectedTimeframe === 'CUSTOM' && (
                <div className="mt-4 space-y-3">
                  <div className="grid grid-cols-1 gap-2">
                    <div>
                      <label className="text-xs font-medium text-sidebar-foreground/70 mb-1 block">Start Date</label>
                      <Input
                        type="date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        className="bg-sidebar-accent text-sidebar-accent-foreground border-sidebar-border text-xs h-8"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-sidebar-foreground/70 mb-1 block">End Date</label>
                      <Input
                        type="date"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        className="bg-sidebar-accent text-sidebar-accent-foreground border-sidebar-border text-xs h-8"
                      />
                    </div>
                  </div>
                  <Button
                    onClick={handleCustomDateChange}
                    size="sm"
                    disabled={!startDate || !endDate}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white text-xs"
                  >
                    <Calendar className="h-3 w-3 mr-2" />
                    Apply Range
                  </Button>
                  {customDateRange && (
                    <div className="p-2 bg-blue-600/20 rounded-md">
                      <p className="text-xs text-blue-200">
                        {new Date(customDateRange.start).toLocaleDateString()} - {new Date(customDateRange.end).toLocaleDateString()}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Technical Indicators */}
            {chartType === 'candlestick' && (
              <div className="p-4 border-b border-sidebar-border">
                <div className="flex items-center gap-2 mb-3">
                  <LineChart className="h-4 w-4 text-sidebar-foreground/70" />
                  <h3 className="text-sm font-medium text-sidebar-foreground/70">Technical Indicators</h3>
                </div>
                <div className="space-y-2">
                  {availableIndicators.map((indicator) => (
                    <Button
                      key={indicator.id}
                      variant="outline"
                      size="sm"
                      className={`w-full text-xs h-auto p-3 flex-col items-start ${
                        technicalIndicators.includes(indicator.id)
                          ? "bg-sidebar-accent text-sidebar-accent-foreground border-sidebar-accent"
                          : "bg-sidebar hover:bg-sidebar-accent border-sidebar-border"
                      }`}
                      onClick={() => toggleIndicator(indicator.id)}
                    >
                      <div className="flex items-center justify-between w-full">
                        <span className="font-medium">{indicator.name}</span>
                        <span className="text-xs">
                          {technicalIndicators.includes(indicator.id) ? '✓' : '○'}
                        </span>
                      </div>
                      <span className="text-xs opacity-70 mt-1">{indicator.description}</span>
                    </Button>
                  ))}
                </div>
                {technicalIndicators.length > 0 && (
                  <div className="mt-3 p-2 bg-blue-600/20 rounded-md">
                    <p className="text-xs text-blue-200">
                      {technicalIndicators.length} indicator{technicalIndicators.length > 1 ? 's' : ''} active
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Watchlist */}
            <div className="p-4 border-b border-sidebar-border">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-medium text-sidebar-foreground/70">Watchlist</h3>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowWatchlist(!showWatchlist)}
                  className="text-xs text-sidebar-foreground/70 hover:text-sidebar-foreground"
                >
                  {showWatchlist ? 'Hide' : 'Show'} ({watchlist.length})
                </Button>
              </div>
              {showWatchlist && (
                <div className="space-y-1 max-h-24 overflow-y-auto">
                  {watchlist.length === 0 ? (
                    <p className="text-sm text-sidebar-foreground/50">No watchlist items</p>
                  ) : (
                    watchlist.map((ticker) => (
                      <div
                        key={ticker}
                        className="flex items-center justify-between bg-sidebar-accent/50 p-2 rounded-md"
                      >
                        <span className="text-sm font-mono text-sidebar-accent-foreground">{ticker}</span>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6 text-sidebar-foreground/70 hover:text-green-500"
                          onClick={() => {
                            if (!selectedTickers.includes(ticker)) {
                              onTickersChange([...selectedTickers, ticker])
                            }
                          }}
                        >
                          <Plus className="h-3 w-3" />
                        </Button>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* Fetch Data Button */}
            <div className="p-4">
              <Button 
                onClick={onFetchData}
                disabled={selectedTickers.length === 0 || isLoading}
                className="w-full bg-green-600 hover:bg-green-700 text-white"
              >
                {isLoading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                    Fetching Data...
                  </>
                ) : (
                  <>
                    <TrendingUp className="h-4 w-4 mr-2" />
                    Analyze Stocks
                  </>
                )}
              </Button>
              
              {selectedTickers.length === 0 && (
                <p className="text-xs text-sidebar-foreground/50 mt-2 text-center">
                  Add stocks to start analysis
                </p>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  )
}