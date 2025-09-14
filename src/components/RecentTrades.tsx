'use client';

export default function RecentTrades() {
  const trades = [
    { pair: 'BTC/USDT', profit: '+$3540', positive: true },
    { pair: 'ETH/USDT', profit: '+$2340', positive: true },
    { pair: 'SOL/USDT', profit: '-$1340', positive: false },
    { pair: 'BNB/USDT', profit: '+$1240', positive: true },
  ];

  return (
    <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800">
      <div className="mb-6">
        <h3 className="text-white text-lg font-semibold mb-1">Recent Trades</h3>
        <p className="text-gray-400 text-sm">You made 265 trades this month.</p>
      </div>
      
      <div className="space-y-4">
        {trades.map((trade, index) => (
          <div key={index} className="flex items-center justify-between py-3 border-b border-gray-800 last:border-b-0">
            <div className="flex items-center space-x-3">
              <div className={`w-2 h-2 rounded-full ${trade.positive ? 'bg-green-500' : 'bg-red-500'}`}></div>
              <span className="text-white font-medium">{trade.pair}</span>
            </div>
            <span className={`font-semibold ${trade.positive ? 'text-green-400' : 'text-red-400'}`}>
              {trade.profit}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}