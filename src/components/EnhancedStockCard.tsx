'use client';

import { TrendingUp, TrendingDown, Volume2, Activity, Target, BarChart3, Newspaper } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { StockQuote } from '@/services/dataSourceService';

interface EnhancedStockCardProps {
  stock: StockQuote;
  isSelected?: boolean;
  onClick?: () => void;
  onRemove?: () => void;
  showRemoveButton?: boolean;
}

export default function EnhancedStockCard({
  stock,
  isSelected = false,
  onClick,
  onRemove,
  showRemoveButton = false
}: EnhancedStockCardProps) {
  const router = useRouter();
  const isPositive = (stock.change || 0) >= 0;
  const Icon = isPositive ? TrendingUp : TrendingDown;
  const colorClass = isPositive ? 'text-green-500' : 'text-red-500';
  const bgColorClass = isPositive ? 'bg-green-500/10' : 'bg-red-500/10';

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(price);
  };

  const formatVolume = (volume: number) => {
    if (volume >= 1e9) return `${(volume / 1e9).toFixed(1)}B`;
    if (volume >= 1e6) return `${(volume / 1e6).toFixed(1)}M`;
    if (volume >= 1e3) return `${(volume / 1e3).toFixed(1)}K`;
    return volume.toString();
  };

  const formatMarketCap = (marketCap: number) => {
    if (marketCap >= 1e12) return `$${(marketCap / 1e12).toFixed(1)}T`;
    if (marketCap >= 1e9) return `$${(marketCap / 1e9).toFixed(1)}B`;
    if (marketCap >= 1e6) return `$${(marketCap / 1e6).toFixed(1)}M`;
    return `$${marketCap}`;
  };

  const getVolumeIntensity = (volume: number, avgVolume?: number) => {
    if (!avgVolume || avgVolume === 0) return 'normal';
    const ratio = volume / avgVolume;
    if (ratio > 2) return 'high';
    if (ratio > 1.5) return 'elevated';
    if (ratio < 0.5) return 'low';
    return 'normal';
  };

  const volumeIntensity = getVolumeIntensity(stock.volume || 0, stock.avgVolume);
  const volumeIntensityColor = {
    high: 'text-red-400',
    elevated: 'text-orange-400',
    normal: 'text-slate-400',
    low: 'text-blue-400'
  }[volumeIntensity];

  return (
    <div
      onClick={onClick}
      className={`relative p-4 rounded-lg border transition-all duration-200 cursor-pointer hover:border-blue-500/50 ${
        isSelected
          ? 'border-blue-500/50 bg-blue-500/5'
          : 'border-slate-700 bg-slate-800/50 hover:bg-slate-800'
      }`}
    >
      {showRemoveButton && onRemove && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          className="absolute top-2 right-2 p-1 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded transition-colors"
        >
          ×
        </button>
      )}

      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex-1">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-white text-lg">{stock.symbol}</h3>
            <button
              onClick={(e) => {
                e.stopPropagation();
                router.push(`/news/${stock.symbol}`);
              }}
              className="p-1 text-slate-400 hover:text-blue-400 hover:bg-blue-500/10 rounded transition-colors"
              title={`View ${stock.symbol} news`}
            >
              <Newspaper className="w-4 h-4" />
            </button>
          </div>
          <div className="text-xs text-slate-400">
            {new Date(stock.timestamp).toLocaleTimeString()}
          </div>
        </div>
        <div className={`p-2 rounded-lg ${bgColorClass}`}>
          <Icon className={`w-5 h-5 ${colorClass}`} />
        </div>
      </div>

      {/* Price Information */}
      <div className="space-y-3">
        {/* Current Price */}
        <div>
          <div className="text-2xl font-bold text-white">
            {formatPrice(stock.price)}
          </div>
          <div className={`flex items-center space-x-1 ${colorClass} text-sm`}>
            <span className="font-medium">
              {isPositive ? '+' : ''}{stock.change?.toFixed(2) || '0.00'}
            </span>
            <span>
              ({isPositive ? '+' : ''}{stock.changePercent?.toFixed(2) || '0.00'}%)
            </span>
          </div>
        </div>

        {/* 52 Week Range */}
        {(stock.high52Week || stock.low52Week) && (
          <div className="space-y-2">
            <div className="flex items-center text-xs text-slate-400">
              <Target className="w-3 h-3 mr-1" />
              52W Range
            </div>
            <div className="relative h-2 bg-slate-700 rounded-full overflow-hidden">
              {stock.low52Week && stock.high52Week && (
                <>
                  {/* Range bar */}
                  <div className="absolute inset-0 bg-gradient-to-r from-red-500 via-yellow-500 to-green-500 opacity-30"></div>
                  {/* Current position indicator */}
                  <div
                    className="absolute top-0 bottom-0 w-1 bg-white rounded-full shadow-lg"
                    style={{
                      left: `${Math.max(0, Math.min(100,
                        ((stock.price - stock.low52Week) / (stock.high52Week - stock.low52Week)) * 100
                      ))}%`
                    }}
                  ></div>
                </>
              )}
            </div>
            <div className="flex justify-between text-xs text-slate-400">
              <span>{stock.low52Week ? formatPrice(stock.low52Week) : 'N/A'}</span>
              <span>{stock.high52Week ? formatPrice(stock.high52Week) : 'N/A'}</span>
            </div>
          </div>
        )}

        {/* Volume & Indicators */}
        <div className="grid grid-cols-2 gap-3 text-xs">
          {/* Volume */}
          <div>
            <div className="flex items-center text-slate-400 mb-1">
              <Volume2 className="w-3 h-3 mr-1" />
              Volume
            </div>
            <div className={`font-medium ${volumeIntensityColor}`}>
              {formatVolume(stock.volume || 0)}
            </div>
            {stock.avgVolume && (
              <div className="text-slate-500 text-xs">
                Avg: {formatVolume(stock.avgVolume)}
              </div>
            )}
          </div>

          {/* Market Cap or P/E */}
          <div>
            {stock.marketCap ? (
              <>
                <div className="flex items-center text-slate-400 mb-1">
                  <BarChart3 className="w-3 h-3 mr-1" />
                  Market Cap
                </div>
                <div className="font-medium text-white">
                  {formatMarketCap(stock.marketCap)}
                </div>
              </>
            ) : stock.pe ? (
              <>
                <div className="flex items-center text-slate-400 mb-1">
                  <Activity className="w-3 h-3 mr-1" />
                  P/E Ratio
                </div>
                <div className="font-medium text-white">
                  {stock.pe.toFixed(1)}
                </div>
              </>
            ) : (
              <div className="text-slate-500 text-xs">
                Additional data unavailable
              </div>
            )}
          </div>
        </div>

        {/* Volume Intensity Indicator */}
        {volumeIntensity !== 'normal' && (
          <div className={`text-xs px-2 py-1 rounded-full border ${
            volumeIntensity === 'high'
              ? 'border-red-500/50 bg-red-500/10 text-red-400'
              : volumeIntensity === 'elevated'
              ? 'border-orange-500/50 bg-orange-500/10 text-orange-400'
              : 'border-blue-500/50 bg-blue-500/10 text-blue-400'
          }`}>
            {volumeIntensity === 'high' && '🔥 High Volume'}
            {volumeIntensity === 'elevated' && '📈 Elevated Volume'}
            {volumeIntensity === 'low' && '📉 Low Volume'}
          </div>
        )}
      </div>
    </div>
  );
}