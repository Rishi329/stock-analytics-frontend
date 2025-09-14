import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const testSymbol = 'AAPL'; // Use AAPL as a test symbol

  try {
    // Test Yahoo Finance API
    const yahooUrl = `https://query1.finance.yahoo.com/v8/finance/chart/${testSymbol}?interval=1d&range=1d`;

    const startTime = Date.now();
    const response = await fetch(yahooUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
      },
      signal: AbortSignal.timeout(10000), // 10 second timeout
    });

    const responseTime = Date.now() - startTime;
    const isHealthy = response.ok;

    let dataQuality = 'unknown';
    if (isHealthy) {
      try {
        const data = await response.json();
        if (data.chart?.result?.[0]?.meta?.regularMarketPrice) {
          dataQuality = 'good';
        } else {
          dataQuality = 'partial';
        }
      } catch {
        dataQuality = 'poor';
      }
    }

    const status = {
      service: 'Yahoo Finance API',
      status: isHealthy ? 'healthy' : 'unhealthy',
      responseTime: `${responseTime}ms`,
      dataQuality,
      timestamp: new Date().toISOString(),
      testSymbol,
      endpoint: yahooUrl,
      httpStatus: response.status
    };

    return NextResponse.json(status, {
      headers: {
        'Cache-Control': 'public, max-age=30', // Cache for 30 seconds
        'Access-Control-Allow-Origin': '*',
      },
    });

  } catch (error) {
    const status = {
      service: 'Yahoo Finance API',
      status: 'error',
      error: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString(),
      testSymbol
    };

    return NextResponse.json(status, {
      status: 503,
      headers: {
        'Access-Control-Allow-Origin': '*',
      },
    });
  }
}