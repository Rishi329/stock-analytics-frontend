'use client';

import { useState, useEffect } from 'react';
import { Newspaper, ExternalLink, Clock, User, RefreshCw, Filter, Search } from 'lucide-react';

interface NewsItem {
  title: string;
  link: string;
  pubDate: string;
  source: string;
  summary?: string;
  thumbnail?: string;
}

interface NewsSectionProps {
  symbol?: string;
  defaultSymbol?: string;
}

export default function NewsSection({ symbol, defaultSymbol = 'AAPL' }: NewsSectionProps) {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentSymbol, setCurrentSymbol] = useState(symbol || defaultSymbol);
  const [searchSymbol, setSearchSymbol] = useState('');
  const [lastUpdated, setLastUpdated] = useState<string>('');

  // Fetch news for a symbol
  const fetchNews = async (stockSymbol: string) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/yahoo-finance/news?symbol=${stockSymbol}&limit=20`);

      if (!response.ok) {
        throw new Error(`Failed to fetch news: ${response.status}`);
      }

      const data = await response.json();

      if (data.error) {
        throw new Error(data.error);
      }

      setNews(data.news || []);
      setLastUpdated(new Date().toLocaleTimeString());

    } catch (err) {
      console.error('News fetch error:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch news');
      setNews([]);
    } finally {
      setLoading(false);
    }
  };

  // Effect to fetch news when symbol changes
  useEffect(() => {
    if (currentSymbol) {
      fetchNews(currentSymbol);
    }
  }, [currentSymbol]);

  // Update symbol when prop changes
  useEffect(() => {
    if (symbol && symbol !== currentSymbol) {
      setCurrentSymbol(symbol);
    }
  }, [symbol]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchSymbol.trim()) {
      setCurrentSymbol(searchSymbol.trim().toUpperCase());
      setSearchSymbol('');
    }
  };

  const handleRefresh = () => {
    if (currentSymbol) {
      fetchNews(currentSymbol);
    }
  };

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffHours / 24);

    if (diffDays > 0) {
      return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    } else if (diffHours > 0) {
      return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    } else {
      return 'Just now';
    }
  };

  return (
    <div className="p-6 bg-slate-900 rounded-xl border border-slate-700">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-white flex items-center">
          <Newspaper className="w-6 h-6 mr-2 text-blue-400" />
          Market News {currentSymbol && `- ${currentSymbol}`}
        </h2>
        <div className="flex items-center space-x-3">
          {lastUpdated && (
            <span className="text-xs text-slate-400">
              Updated: {lastUpdated}
            </span>
          )}
          <button
            onClick={handleRefresh}
            disabled={loading}
            className="p-2 text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg transition-colors disabled:opacity-50"
            title="Refresh news"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Search */}
      <form onSubmit={handleSearch} className="mb-6">
        <div className="flex space-x-2">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
            <input
              type="text"
              value={searchSymbol}
              onChange={(e) => setSearchSymbol(e.target.value.toUpperCase())}
              placeholder="Search news for symbol (e.g., AAPL)"
              className="w-full pl-10 pr-4 py-2 bg-slate-800 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:border-blue-400"
            />
          </div>
          <button
            type="submit"
            disabled={loading || !searchSymbol.trim()}
            className="px-4 py-2 bg-blue-500 hover:bg-blue-600 disabled:bg-slate-600 rounded-lg text-white font-medium transition-colors"
          >
            Search
          </button>
        </div>
      </form>

      {/* Loading State */}
      {loading && (
        <div className="flex items-center justify-center py-12">
          <div className="flex items-center space-x-3 text-slate-400">
            <RefreshCw className="w-5 h-5 animate-spin" />
            <span>Loading news for {currentSymbol}...</span>
          </div>
        </div>
      )}

      {/* Error State */}
      {error && !loading && (
        <div className="p-4 bg-red-900/20 border border-red-500/50 rounded-lg">
          <div className="flex items-center text-red-400">
            <span className="font-medium">Error loading news:</span>
            <span className="ml-2">{error}</span>
          </div>
        </div>
      )}

      {/* News List */}
      {!loading && !error && (
        <div className="space-y-4">
          {news.length > 0 ? (
            news.map((item, index) => (
              <article
                key={index}
                className="p-4 bg-slate-800/50 border border-slate-700 rounded-lg hover:bg-slate-800 transition-colors"
              >
                <div className="flex items-start space-x-4">
                  {/* Thumbnail */}
                  {item.thumbnail && (
                    <div className="flex-shrink-0 w-20 h-20 bg-slate-700 rounded-lg overflow-hidden">
                      <img
                        src={item.thumbnail}
                        alt=""
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = 'none';
                        }}
                      />
                    </div>
                  )}

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    {/* Title */}
                    <h3 className="font-semibold text-white mb-2 line-clamp-2 leading-tight">
                      <a
                        href={item.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:text-blue-400 transition-colors inline-flex items-center"
                      >
                        {item.title}
                        <ExternalLink className="w-3 h-3 ml-1 flex-shrink-0" />
                      </a>
                    </h3>

                    {/* Summary */}
                    {item.summary && (
                      <p className="text-slate-300 text-sm mb-3 line-clamp-2">
                        {item.summary}
                      </p>
                    )}

                    {/* Meta */}
                    <div className="flex items-center space-x-4 text-xs text-slate-400">
                      <div className="flex items-center">
                        <User className="w-3 h-3 mr-1" />
                        {item.source}
                      </div>
                      <div className="flex items-center">
                        <Clock className="w-3 h-3 mr-1" />
                        {formatTimeAgo(item.pubDate)}
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            ))
          ) : (
            <div className="text-center py-12">
              <Newspaper className="w-12 h-12 mx-auto mb-4 text-slate-600" />
              <h3 className="text-lg font-medium text-slate-400 mb-2">
                No news found
              </h3>
              <p className="text-slate-500">
                No recent news available for {currentSymbol}. Try searching for a different symbol.
              </p>
            </div>
          )}
        </div>
      )}

      {/* Quick Symbol Buttons */}
      <div className="mt-6 pt-4 border-t border-slate-700">
        <div className="flex items-center justify-between mb-3">
          <h4 className="text-sm font-medium text-slate-300">Quick Search:</h4>
        </div>
        <div className="flex flex-wrap gap-2">
          {['AAPL', 'GOOGL', 'MSFT', 'AMZN', 'TSLA', 'META', 'NVDA', 'NFLX'].map((tickerSymbol) => (
            <button
              key={tickerSymbol}
              onClick={() => setCurrentSymbol(tickerSymbol)}
              disabled={loading}
              className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
                currentSymbol === tickerSymbol
                  ? 'bg-blue-500 text-white'
                  : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
              } disabled:opacity-50`}
            >
              {tickerSymbol}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}