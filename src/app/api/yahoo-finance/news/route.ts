import { NextRequest, NextResponse } from 'next/server';

interface NewsItem {
  title: string;
  link: string;
  pubDate: string;
  source: string;
  summary?: string;
  thumbnail?: string;
}

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const symbol = searchParams.get('symbol');
  const category = searchParams.get('category') || 'general'; // general, earnings, analyst, etc.
  const limit = parseInt(searchParams.get('limit') || '10');

  if (!symbol) {
    return NextResponse.json({ error: 'Symbol parameter is required' }, { status: 400 });
  }

  try {
    // Multiple news sources approach
    const newsResults = await Promise.allSettled([
      fetchYahooFinanceNews(symbol, limit),
      fetchGeneralFinanceNews(symbol, limit / 2)
    ]);

    let allNews: NewsItem[] = [];

    // Combine results from all sources
    newsResults.forEach((result, index) => {
      if (result.status === 'fulfilled' && result.value) {
        allNews = allNews.concat(result.value);
      }
    });

    // Remove duplicates based on title similarity
    const uniqueNews = removeDuplicateNews(allNews);

    // Sort by date (newest first) and limit results
    const sortedNews = uniqueNews
      .sort((a, b) => new Date(b.pubDate).getTime() - new Date(a.pubDate).getTime())
      .slice(0, limit);

    return NextResponse.json({
      symbol,
      news: sortedNews,
      totalCount: sortedNews.length,
      sources: ['Yahoo Finance', 'Financial APIs'],
      timestamp: new Date().toISOString()
    }, {
      headers: {
        'Cache-Control': 'public, max-age=300', // Cache for 5 minutes
        'Access-Control-Allow-Origin': '*',
      },
    });

  } catch (error) {
    console.error('News API error:', error);

    return NextResponse.json({
      error: error instanceof Error ? error.message : 'Unknown error occurred',
      symbol,
      news: [],
      timestamp: new Date().toISOString()
    }, { status: 500 });
  }
}

// Fetch news from Yahoo Finance
async function fetchYahooFinanceNews(symbol: string, limit: number): Promise<NewsItem[]> {
  try {
    // Yahoo Finance search news endpoint
    const searchUrl = `https://query2.finance.yahoo.com/v1/finance/search?q=${symbol}&lang=en-US&region=US&quotesCount=0&newsCount=${limit}&enableFuzzyQuery=false&quotesQueryId=tss_match_phrase_query&multiQuoteQueryId=multi_quote_single_token_query&newsQueryId=news_cie_vespa&enableCb=true&enableNavLinks=true&enableEnhancedTrivialQuery=true`;

    const response = await fetch(searchUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
        'Accept': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Yahoo Finance news API returned ${response.status}`);
    }

    const data = await response.json();
    const news = data?.news || [];

    return news.map((item: any): NewsItem => ({
      title: item.title || 'No title available',
      link: item.link || '#',
      pubDate: new Date(item.providerPublishTime * 1000).toISOString(),
      source: item.publisher || 'Yahoo Finance',
      summary: item.summary || '',
      thumbnail: item.thumbnail?.resolutions?.[0]?.url || ''
    }));

  } catch (error) {
    console.error('Yahoo Finance news fetch error:', error);
    return [];
  }
}

// Fetch general finance news (fallback method)
async function fetchGeneralFinanceNews(symbol: string, limit: number): Promise<NewsItem[]> {
  try {
    // This is a fallback approach using a more general financial news search
    // You could integrate with other news APIs here like NewsAPI, Alpha Vantage, etc.

    // For now, return some sample/fallback news structure
    const sampleNews: NewsItem[] = [
      {
        title: `${symbol} Stock Analysis - Latest Market Update`,
        link: `https://finance.yahoo.com/quote/${symbol}/news`,
        pubDate: new Date().toISOString(),
        source: 'Market Analysis',
        summary: `Latest market analysis and updates for ${symbol} stock performance.`,
        thumbnail: ''
      }
    ];

    return sampleNews.slice(0, limit);

  } catch (error) {
    console.error('General finance news fetch error:', error);
    return [];
  }
}

// Remove duplicate news based on title similarity
function removeDuplicateNews(news: NewsItem[]): NewsItem[] {
  const seen = new Set<string>();
  const unique: NewsItem[] = [];

  for (const item of news) {
    // Create a normalized title for comparison
    const normalizedTitle = item.title.toLowerCase()
      .replace(/[^\w\s]/g, '')
      .replace(/\s+/g, ' ')
      .trim();

    if (!seen.has(normalizedTitle)) {
      seen.add(normalizedTitle);
      unique.push(item);
    }
  }

  return unique;
}

// Handle CORS preflight
export async function OPTIONS(request: NextRequest) {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}