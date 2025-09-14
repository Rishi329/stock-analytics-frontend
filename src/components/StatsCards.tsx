'use client';

interface StatsCardsProps {
  stockData: any;
}

export default function StatsCards({ stockData }: StatsCardsProps) {
  const getStats = () => {
    if (!stockData) return [];
    
    const symbols = Object.keys(stockData);
    return symbols.map(symbol => {
      const data = stockData[symbol];
      if (!data || !data.close || data.close.length < 2) {
        return {
          symbol,
          price: 0,
          change: 0,
          changePercent: 0,
          isPositive: true
        };
      }
      
      const latest = data.close[data.close.length - 1] || 0;
      const previous = data.close[data.close.length - 2] || 0;
      const change = latest - previous;
      const changePercent = previous !== 0 ? (change / previous) * 100 : 0;
      
      return {
        symbol,
        price: latest,
        change,
        changePercent,
        isPositive: change >= 0
      };
    }).filter(stat => stat.price > 0);
  };

  const stats = getStats();

  if (stats.length === 0) {
    return null;
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {stats.map((stat, index) => (
        <div key={stat.symbol} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
              index % 4 === 0 ? 'bg-cyan-100 text-cyan-600' :
              index % 4 === 1 ? 'bg-amber-100 text-amber-600' :
              index % 4 === 2 ? 'bg-lime-100 text-lime-600' :
              'bg-purple-100 text-purple-600'
            }`}>
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
            </div>
            <div className={`px-2 py-1 rounded-lg text-xs font-medium ${
              stat.isPositive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
            }`}>
              {stat.isPositive ? '+' : ''}{stat.changePercent.toFixed(2)}%
            </div>
          </div>
          
          <div>
            <h3 className="text-gray-600 text-sm font-medium mb-1">{stat.symbol}</h3>
            <div className="flex items-baseline space-x-2">
              <span className="text-2xl font-bold text-gray-900">${stat.price.toFixed(2)}</span>
              <span className={`text-sm font-medium ${
                stat.isPositive ? 'text-green-600' : 'text-red-600'
              }`}>
                {stat.isPositive ? '+' : ''}${stat.change.toFixed(2)}
              </span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}