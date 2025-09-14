# TradingView-Style Stock Analytics Dashboard

A comprehensive stock analytics dashboard with TradingView-style functionality, multi-source data integration, and responsive design.

## 🚀 Key Features

### 📊 **TradingView-Style Chart Component**
- **Resizable Chart Window**: Drag the bottom border to adjust chart height (300px - 800px)
- **Fullscreen Mode**: Click the expand icon to view charts in fullscreen
- **Multiple Chart Types**: 
  - Line charts with area fill
  - Candlestick/OHLC charts 
  - Bar charts
- **Interactive Features**:
  - Zoom and pan with mouse/trackpad
  - Data zoom slider at bottom
  - Crosshair tooltip with detailed price info
  - Built-in toolbox (zoom, reset, save image)

### 🔄 **Multi-Source Data Provider**
Switch between data sources in the navigation bar:

- **Yahoo Finance** (Free, no API key) - Default recommended option
- **Finnhub** (60 calls/minute) - Professional financial data
- **Alpha Vantage** (25 calls/day) - Popular API provider  
- **Twelve Data** (800 calls/day) - High-quality data
- **Financial Modeling Prep** (250 calls/day) - Company fundamentals

### 🔍 **Advanced Stock Search**
- **Smart Search**: Search by symbol, company name, or sector
- **Favorites System**: Star symbols for quick access
- **Recent Symbols**: Automatically tracks your search history
- **Popular Stocks**: Quick access to major stocks (AAPL, GOOGL, etc.)
- **Keyboard Navigation**: Enter to select, Escape to close

### 📈 **Dynamic Watchlist**
- **Add/Remove Stocks**: Build your custom watchlist
- **Real-time Quotes**: Live price updates during market hours
- **Quick Navigation**: Click any watchlist item to view its chart
- **Persistent Storage**: Watchlist saved to localStorage
- **Price Change Indicators**: Green/red indicators with trend arrows

### ⚙️ **Chart Controls & Indicators**
- **Time Range Selector**: 1D, 5D, 1M, 3M, 6M, 1Y, 2Y, 5Y
- **Chart Type Toggle**: Line, Candlestick, Bar charts
- **Volume Indicator**: Toggle volume chart below main chart
- **Technical Indicators**: Built-in support for common indicators
- **Data Refresh**: Manual refresh button for latest data

## 🛠 Setup Instructions

### 1. **Environment Configuration**
The following API keys are already configured in `.env.local`:

```bash
# Primary recommended source (60 calls/minute)
NEXT_PUBLIC_FINNHUB_API_KEY=d30fc01r01qnmrsea5egd30fc01r01qnmrsea5f0

# Alternative sources
NEXT_PUBLIC_ALPHA_VANTAGE_API_KEY=FX6YUV1XLR9Q9MC7
NEXT_PUBLIC_TWELVE_DATA_API_KEY=033fe96c898448e8b5bb5ebb68c7c14d
NEXT_PUBLIC_FMP_API_KEY=3tZthYoIqJmYk5lzVFQ0nwVryGBt8Efm
```

### 2. **Start Development Server**
```bash
cd stock-analytics-frontend
npm run dev
```

### 3. **Access Application**
- Open http://localhost:3000
- Login/register with Firebase Auth
- Navigate to the dashboard

## 📱 **Responsive Design**

### **Desktop (1024px+)**
- Full sidebar with watchlist
- Resizable chart component
- Complete navigation and controls

### **Tablet (768px - 1023px)**
- Collapsible sidebar
- Touch-friendly chart interactions
- Optimized button sizing

### **Mobile (< 768px)**
- Mobile-optimized layout
- Swipe gestures for chart navigation
- Compact watchlist view
- Bottom sheet for controls

## 🎯 **Usage Guide**

### **Getting Started**
1. **Search for a Stock**: Use the search bar to find stocks by symbol or company name
2. **Add to Watchlist**: Click the "+" button to add stocks to your watchlist
3. **Switch Data Sources**: Use the dropdown in the navigation to switch between data providers
4. **Customize Chart**: Select time range, chart type, and toggle indicators

### **Chart Interactions**
- **Zoom**: Hold Shift + mouse wheel to zoom
- **Pan**: Click and drag to pan the chart
- **Resize**: Drag the bottom border to adjust height
- **Fullscreen**: Click expand icon for fullscreen view
- **Reset**: Use toolbox reset button to restore original view

### **Watchlist Management**
- **Add Symbol**: Click "+" in watchlist header or "Add to Watchlist" button
- **Remove Symbol**: Click "x" next to any watchlist item
- **Refresh Data**: Click refresh icon to update all watchlist prices
- **Quick Switch**: Click any watchlist item to view its chart

## 🔧 **Technical Architecture**

### **Data Sources Integration**
- Centralized `DataSourceService` manages all API providers
- Fallback system: If primary source fails, automatically tries Yahoo Finance
- Caching layer reduces API calls and improves performance
- Rate limiting awareness with provider-specific logic

### **Chart Component Features**
- Built on ECharts for high performance
- Responsive canvas that adapts to container size
- Memory efficient with proper cleanup on unmount
- Real-time data updates during market hours

### **State Management**
- React hooks for local component state
- localStorage for persistent data (watchlist, favorites)
- Context providers for global app state
- Optimistic updates for better UX

## 🚨 **Rate Limits & Recommendations**

### **Recommended Usage**
1. **Start with Yahoo Finance**: Free and reliable for most use cases
2. **Switch to Finnhub**: For real-time data and professional features
3. **Use Twelve Data**: For high-volume applications
4. **Alpha Vantage**: For technical analysis and global markets

### **Rate Limit Management**
- Built-in caching reduces unnecessary API calls
- Error handling with fallback to backup providers
- User notifications when rate limits are reached
- Automatic switching to free providers when needed

## 🎨 **Customization Options**

### **Themes**
- Dark theme optimized for financial data
- Professional color schemes
- High contrast for accessibility
- Customizable chart colors

### **Layout Options**
- Resizable chart panels
- Collapsible sidebar
- Fullscreen chart mode
- Responsive breakpoints

## 📊 **Supported Chart Types**

### **Line Charts**
- Smooth line rendering
- Area fill gradients
- Multiple stock overlays
- Price change indicators

### **Candlestick Charts**
- OHLC data visualization
- Green/red candle coloring
- Volume correlation
- Pattern recognition ready

### **Bar Charts**
- Volume-weighted bars
- Color-coded price changes
- Historical comparisons
- Custom time intervals

## 🔮 **Future Enhancements**

- [ ] Real-time WebSocket data feeds
- [ ] Advanced technical indicators (RSI, MACD, Bollinger Bands)
- [ ] Portfolio tracking and performance analytics
- [ ] News sentiment analysis integration
- [ ] Options and derivatives data
- [ ] Social trading features
- [ ] Mobile app version
- [ ] AI-powered insights and alerts

---

## 🚀 **Ready to Use!**

Your stock analytics dashboard is now configured with:
✅ Multi-source data integration  
✅ TradingView-style charts  
✅ Responsive design  
✅ Advanced search and watchlist  
✅ Real-time updates  

Visit http://localhost:3000 to start trading like a pro! 📈