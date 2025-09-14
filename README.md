# 📈 Stock Analytics Dashboard - Frontend

A modern, professional stock analytics dashboard built with **Next.js 14**, **TypeScript**, and **Firebase Authentication**. Features real-time stock data, interactive charts, technical analysis, and more.

## ✨ Features

### 🔐 Authentication & User Management
- **Firebase Authentication** integration
- User profile management with Firestore
- Secure token-based API access
- User preferences and favorites storage

### 📊 Real-Time Stock Data
- **Live market data** with WebSocket-like updates
- Support for multiple timeframes: `1D`, `5D`, `1W`, `1M`, `3M`, `1Y`, `YTD`, `MTD`
- **Real-time quotes** with price change indicators
- Market status tracking (Open/Closed)

### 📈 Advanced Charting
- **Interactive candlestick charts** with ECharts
- **Line charts** with area fills and moving averages
- **Volume analysis** with price correlation
- Technical indicators: MA5, MA20, MA50
- Responsive zoom and pan functionality
- Professional tooltips with OHLCV data

### 🎯 Professional Features
- **Technical Analysis** tools and indicators
- **Stock Screener** for finding opportunities
- **Options Flow** analysis
- **Advanced Analytics** with AI-powered insights
- Multi-symbol comparison and analysis
- Customizable dashboard layouts

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ and npm/yarn
- Firebase project with Authentication and Firestore enabled
- Backend API running (see backend README)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd stock-analytics-frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   ```

3. **Environment Configuration**
   
   Create `.env.local` file in the root directory:
   ```env
   # Firebase Configuration
   NEXT_PUBLIC_FIREBASE_API_KEY=your-api-key
   NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-auth-domain
   NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
   NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-storage-bucket
   NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
   NEXT_PUBLIC_FIREBASE_APP_ID=your-app-id
   NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=your-measurement-id

   # API Configuration
   NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
   NEXT_PUBLIC_ENVIRONMENT=development
   ```

### Firebase Setup

1. **Create Firebase Project**
   - Go to [Firebase Console](https://console.firebase.google.com/)
   - Create a new project
   - Enable Authentication and Firestore Database

2. **Authentication Setup**
   - Enable Email/Password authentication
   - Optionally enable Google, GitHub, etc.

3. **Firestore Database**
   - Create database in production mode
   - Set up security rules:
   ```javascript
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /users/{userId} {
         allow read, write: if request.auth != null && request.auth.uid == userId;
       }
       match /user_activity/{document} {
         allow write: if request.auth != null;
       }
     }
   }
   ```

### Running the Application

```bash
# Development mode
npm run dev
# or
yarn dev

# Production build
npm run build
npm start

# Linting and type checking
npm run lint
npm run type-check
```

Open [http://localhost:3000](http://localhost:3000) to view the application.

## 🏗️ Project Structure

```
src/
├── app/                    # Next.js 14 App Router
│   ├── dashboard/          # Dashboard page
│   ├── login/              # Authentication pages
│   └── layout.tsx          # Root layout
├── components/             # React components
│   ├── ui/                 # Reusable UI components
│   ├── Dashboard.tsx       # Main dashboard
│   ├── AdvancedStockChart.tsx  # Enhanced charting
│   ├── TechnicalAnalysis.tsx   # Technical analysis tools
│   └── ...                 # Other components
├── hooks/                  # Custom React hooks
│   ├── useRealStockData.ts # Real-time data fetching
│   └── useStockData.ts     # Stock data management
├── lib/                    # Utility libraries
│   ├── firebase-client.ts  # Firebase configuration
│   └── utils.ts            # Helper functions
├── services/               # API services
│   ├── robustStockDataService.ts  # Stock data service
│   └── ...                 # Other services
├── types/                  # TypeScript definitions
└── utils/                  # Utility functions
```

## 🎨 Features Deep Dive

### Real-Time Data Integration
- **30-second polling** for live quotes during market hours
- **WebSocket-style updates** without actual WebSocket overhead
- **Intelligent caching** to minimize API calls
- **Error handling** with fallback mechanisms

### Chart Types & Analysis
- **Candlestick Charts**: OHLCV data with volume correlation
- **Line Charts**: Clean price action with moving averages
- **Technical Indicators**: MA5, MA20, MA50 overlays
- **Zoom & Pan**: Interactive chart navigation
- **Multi-timeframe**: Optimized intervals per timeframe

### Responsive Design
- **Mobile-first** approach with responsive breakpoints
- **Dark theme** optimized for trading environments
- **Clean UI** with professional trading aesthetics
- **Accessibility** features and keyboard navigation

## 🔧 Configuration

### Timeframe Configuration
```typescript
const TIME_RANGES = [
  { value: '1D', label: '1 Day' },     // 1-minute intervals
  { value: '5D', label: '5 Days' },    // 5-minute intervals
  { value: '1W', label: '1 Week' },    // 15-minute intervals
  { value: '1M', label: '1 Month' },   // 1-hour intervals
  { value: '3M', label: '3 Months' },  // Daily intervals
  { value: '1Y', label: '1 Year' },    // Daily intervals
  { value: 'YTD', label: 'Year to Date' },
  { value: 'MTD', label: 'Month to Date' },
];
```

### Chart Customization
```typescript
// Customize chart colors and themes
const chartColors = {
  primary: '#3b82f6',
  success: '#10b981', 
  danger: '#ef4444',
  warning: '#f59e0b',
  // ... more colors
};
```

## 🐛 Troubleshooting

### Common Issues

1. **Firebase Authentication Errors**
   - Verify `.env.local` configuration
   - Check Firebase project settings
   - Ensure authentication methods are enabled

2. **API Connection Issues**
   - Verify backend is running on correct port
   - Check CORS configuration
   - Validate API endpoints

3. **Chart Rendering Issues**
   - Clear browser cache
   - Check console for ECharts errors
   - Verify data format compatibility

4. **Real-time Data Not Updating**
   - Check network connectivity
   - Verify API rate limits
   - Check browser console for errors

### Debug Mode
Enable debug logging:
```typescript
// Add to your component
const DEBUG = process.env.NODE_ENV === 'development';
if (DEBUG) console.log('Stock data:', data);
```

## 🚀 Deployment

### Vercel (Recommended)
```bash
npm install -g vercel
vercel
```

### Manual Deployment
```bash
npm run build
npm start
```

### Environment Variables for Production
- Set all `NEXT_PUBLIC_*` variables in your deployment platform
- Use production Firebase project
- Configure production API endpoints

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License.

## 🔗 Related

- [Backend API Documentation](../stock-analytics-backend/README.md)
- [Firebase Documentation](https://firebase.google.com/docs)
- [Next.js Documentation](https://nextjs.org/docs)
- [ECharts Documentation](https://echarts.apache.org/en/index.html)

---

**🤖 Built with AI assistance using Claude Code**