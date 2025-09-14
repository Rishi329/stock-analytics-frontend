import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const symbol = searchParams.get('symbol');
  const interval = searchParams.get('interval') || '1d';
  const range = searchParams.get('range') || '1d';

  if (!symbol) {
    return NextResponse.json({ error: 'Symbol parameter is required' }, { status: 400 });
  }

  try {
    // Yahoo Finance API URL
    const yahooUrl = `https://query1.finance.yahoo.com/v8/finance/chart/${symbol}?interval=${interval}&range=${range}`;

    const response = await fetch(yahooUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
        'Accept': 'application/json',
        'Accept-Language': 'en-US,en;q=0.9',
        'Accept-Encoding': 'gzip, deflate, br',
        'Connection': 'keep-alive',
        'Upgrade-Insecure-Requests': '1',
      },
    });

    if (!response.ok) {
      throw new Error(`Yahoo Finance API returned ${response.status}: ${response.statusText}`);
    }

    const data = await response.json();

    // Validate response structure
    if (!data.chart || !data.chart.result || data.chart.result.length === 0) {
      return NextResponse.json({
        error: `No chart data available for symbol ${symbol}`,
        symbol,
        timestamp: new Date().toISOString()
      }, { status: 404 });
    }

    const result = data.chart.result[0];
    const meta = result.meta;
    const quote = result.indicators?.quote?.[0];

    if (!meta) {
      return NextResponse.json({
        error: `Invalid data structure for symbol ${symbol}`,
        symbol,
        timestamp: new Date().toISOString()
      }, { status: 422 });
    }

    // Extract stock data
    const currentPrice = meta.regularMarketPrice || quote?.close?.[quote.close.length - 1];
    const previousClose = meta.previousClose || meta.chartPreviousClose;

    if (currentPrice === undefined || currentPrice === null) {
      return NextResponse.json({
        error: `No valid price data for symbol ${symbol}`,
        symbol,
        timestamp: new Date().toISOString()
      }, { status: 422 });
    }

    const change = currentPrice - (previousClose || currentPrice);
    const changePercent = previousClose ? (change / previousClose) * 100 : 0;

    const stockData = {
      symbol: symbol.toUpperCase(),
      price: Math.round(currentPrice * 100) / 100,
      change: Math.round(change * 100) / 100,
      changePercent: Math.round(changePercent * 100) / 100,
      volume: quote?.volume?.[quote.volume.length - 1] || 0,
      marketCap: meta.marketCap,
      pe: meta.trailingPE,
      high52Week: meta.fiftyTwoWeekHigh,
      low52Week: meta.fiftyTwoWeekLow,
      avgVolume: meta.averageDailyVolume10Day,
      marketState: meta.marketState,
      exchangeName: meta.exchangeName,
      currency: meta.currency,
      timestamp: new Date().toISOString(),
      dataSource: 'yahoo-finance-proxy'
    };

    return NextResponse.json(stockData, {
      headers: {
        'Cache-Control': 'public, max-age=60', // Cache for 1 minute
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET',
        'Access-Control-Allow-Headers': 'Content-Type',
      },
    });

  } catch (error) {
    console.error('Yahoo Finance proxy error:', error);

    return NextResponse.json({
      error: error instanceof Error ? error.message : 'Unknown error occurred',
      symbol,
      timestamp: new Date().toISOString(),
      dataSource: 'yahoo-finance-proxy'
    }, { status: 500 });
  }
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