"use client"

import React, { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import { initFirebase } from '@/lib/firebase-client'
import Navbar from '@/components/Navbar'
import NewsSection from '@/components/NewsSection'
import { ArrowLeft, TrendingUp } from 'lucide-react'
import { dataSourceService } from '@/services/dataSourceService'

export default function SymbolNewsPage() {
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [stockData, setStockData] = useState<any>(null)
  const [stockLoading, setStockLoading] = useState(false)
  const router = useRouter()
  const params = useParams()
  const symbol = params?.symbol as string

  useEffect(() => {
    let unsubscribe: (() => void) | undefined

    const setupAuth = async () => {
      const { auth } = await initFirebase()
      unsubscribe = onAuthStateChanged(auth, (user: any) => {
        if (user) {
          setUser(user)
        } else {
          router.push('/')
        }
        setLoading(false)
      })
    }

    setupAuth()

    return () => {
      if (unsubscribe) unsubscribe()
    }
  }, [router])

  // Fetch stock data for the symbol
  useEffect(() => {
    if (symbol) {
      const fetchStockData = async () => {
        setStockLoading(true)
        try {
          const quote = await dataSourceService.getQuote(symbol.toUpperCase())
          setStockData(quote)
        } catch (error) {
          console.error('Failed to fetch stock data:', error)
        } finally {
          setStockLoading(false)
        }
      }
      fetchStockData()
    }
  }, [symbol])

  const handleLogout = async () => {
    const { auth } = await initFirebase()
    await signOut(auth)
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(price)
  }

  const formatChange = (change: number, changePercent: number) => {
    const isPositive = change >= 0
    const colorClass = isPositive ? 'text-green-400' : 'text-red-400'

    return (
      <div className={`flex items-center space-x-1 ${colorClass}`}>
        <TrendingUp className={`w-4 h-4 ${isPositive ? '' : 'rotate-180'}`} />
        <span className="font-medium">
          {isPositive ? '+' : ''}{change.toFixed(2)} ({isPositive ? '+' : ''}{changePercent.toFixed(2)}%)
        </span>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-white text-lg">Loading...</div>
      </div>
    )
  }

  if (!user) {
    return null // Will redirect to login
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Navigation */}
      <Navbar onLogout={handleLogout} user={user} />

      {/* Main Content */}
      <div className="container mx-auto px-4 py-6">
        <div className="max-w-6xl mx-auto">
          {/* Back Button */}
          <button
            onClick={() => router.back()}
            className="flex items-center space-x-2 text-slate-400 hover:text-white mb-6 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>

          {/* Page Header with Stock Info */}
          <div className="mb-8">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-white mb-2">
                  {symbol?.toUpperCase()} News
                </h1>
                <p className="text-slate-400">
                  Latest news and updates for {symbol?.toUpperCase()}
                </p>
              </div>

              {/* Stock Price Card */}
              {stockData && !stockLoading && (
                <div className="bg-slate-800 rounded-lg p-4 border border-slate-700">
                  <div className="text-right">
                    <div className="text-lg font-semibold text-white mb-1">
                      {formatPrice(stockData.price)}
                    </div>
                    {formatChange(stockData.change || 0, stockData.changePercent || 0)}
                    <div className="text-xs text-slate-400 mt-1">
                      {new Date(stockData.timestamp).toLocaleTimeString()}
                    </div>
                  </div>
                </div>
              )}

              {stockLoading && (
                <div className="bg-slate-800 rounded-lg p-4 border border-slate-700">
                  <div className="text-slate-400 text-sm">Loading price...</div>
                </div>
              )}
            </div>

            {/* Additional Stock Metrics */}
            {stockData && !stockLoading && (
              <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4">
                {stockData.volume && (
                  <div className="bg-slate-800/50 rounded-lg p-3 border border-slate-700">
                    <div className="text-xs text-slate-400 mb-1">Volume</div>
                    <div className="text-sm font-medium text-white">
                      {stockData.volume.toLocaleString()}
                    </div>
                  </div>
                )}

                {stockData.marketCap && (
                  <div className="bg-slate-800/50 rounded-lg p-3 border border-slate-700">
                    <div className="text-xs text-slate-400 mb-1">Market Cap</div>
                    <div className="text-sm font-medium text-white">
                      ${(stockData.marketCap / 1e9).toFixed(1)}B
                    </div>
                  </div>
                )}

                {stockData.high52Week && (
                  <div className="bg-slate-800/50 rounded-lg p-3 border border-slate-700">
                    <div className="text-xs text-slate-400 mb-1">52W High</div>
                    <div className="text-sm font-medium text-white">
                      {formatPrice(stockData.high52Week)}
                    </div>
                  </div>
                )}

                {stockData.low52Week && (
                  <div className="bg-slate-800/50 rounded-lg p-3 border border-slate-700">
                    <div className="text-xs text-slate-400 mb-1">52W Low</div>
                    <div className="text-sm font-medium text-white">
                      {formatPrice(stockData.low52Week)}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* News Section */}
          <NewsSection symbol={symbol?.toUpperCase()} />
        </div>
      </div>
    </div>
  )
}