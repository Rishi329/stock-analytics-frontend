"use client"

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import { initFirebase } from '@/lib/firebase-client'
import Navbar from '@/components/Navbar'
import NewsSection from '@/components/NewsSection'

export default function NewsPage() {
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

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

  const handleLogout = async () => {
    const { auth } = await initFirebase()
    await signOut(auth)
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
          {/* Page Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-white mb-2">Market News</h1>
            <p className="text-slate-400">
              Stay updated with the latest financial news and market insights
            </p>
          </div>

          {/* News Section */}
          <NewsSection />
        </div>
      </div>
    </div>
  )
}