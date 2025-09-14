export interface TechnicalIndicator {
  name: string
  data: Array<{
    timestamp: string
    value: number | null
  }>
  color: string
  type: 'line' | 'bar'
}

export function calculateSMA(
  data: Array<{ timestamp: string; close: number }>, 
  period: number
): TechnicalIndicator {
  const smaData = []
  
  for (let i = 0; i < data.length; i++) {
    if (i < period - 1) {
      smaData.push({
        timestamp: data[i].timestamp,
        value: null
      })
    } else {
      const sum = data.slice(i - period + 1, i + 1).reduce((acc, item) => acc + item.close, 0)
      smaData.push({
        timestamp: data[i].timestamp,
        value: sum / period
      })
    }
  }
  
  return {
    name: `SMA(${period})`,
    data: smaData,
    color: '#f59e0b',
    type: 'line'
  }
}

export function calculateEMA(
  data: Array<{ timestamp: string; close: number }>, 
  period: number
): TechnicalIndicator {
  const emaData = []
  const multiplier = 2 / (period + 1)
  
  // First EMA value is SMA
  let ema = data.slice(0, period).reduce((acc, item) => acc + item.close, 0) / period
  
  for (let i = 0; i < data.length; i++) {
    if (i < period - 1) {
      emaData.push({
        timestamp: data[i].timestamp,
        value: null
      })
    } else if (i === period - 1) {
      emaData.push({
        timestamp: data[i].timestamp,
        value: ema
      })
    } else {
      ema = (data[i].close - ema) * multiplier + ema
      emaData.push({
        timestamp: data[i].timestamp,
        value: ema
      })
    }
  }
  
  return {
    name: `EMA(${period})`,
    data: emaData,
    color: '#8b5cf6',
    type: 'line'
  }
}

export function calculateRSI(
  data: Array<{ timestamp: string; close: number }>, 
  period: number = 14
): TechnicalIndicator {
  const rsiData = []
  
  if (data.length < period + 1) {
    return {
      name: `RSI(${period})`,
      data: data.map(item => ({ timestamp: item.timestamp, value: null })),
      color: '#ec4899',
      type: 'line'
    }
  }
  
  // Calculate price changes
  const changes = []
  for (let i = 1; i < data.length; i++) {
    changes.push(data[i].close - data[i - 1].close)
  }
  
  // Calculate initial averages
  let avgGain = 0
  let avgLoss = 0
  
  for (let i = 0; i < period; i++) {
    if (changes[i] > 0) {
      avgGain += changes[i]
    } else {
      avgLoss += Math.abs(changes[i])
    }
  }
  
  avgGain /= period
  avgLoss /= period
  
  // Add null values for insufficient data
  for (let i = 0; i <= period; i++) {
    rsiData.push({
      timestamp: data[i].timestamp,
      value: null
    })
  }
  
  // Calculate RSI
  for (let i = period; i < changes.length; i++) {
    const change = changes[i]
    const gain = change > 0 ? change : 0
    const loss = change < 0 ? Math.abs(change) : 0
    
    avgGain = (avgGain * (period - 1) + gain) / period
    avgLoss = (avgLoss * (period - 1) + loss) / period
    
    const rs = avgGain / (avgLoss || 0.001) // Avoid division by zero
    const rsi = 100 - (100 / (1 + rs))
    
    rsiData.push({
      timestamp: data[i + 1].timestamp,
      value: rsi
    })
  }
  
  return {
    name: `RSI(${period})`,
    data: rsiData,
    color: '#ec4899',
    type: 'line'
  }
}