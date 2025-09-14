"use client"

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import { initFirebase } from '@/lib/firebase-client'
import StockAnalyticsDashboard from '@/components/StockAnalyticsDashboard'

export default function Dashboard() {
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
        <div className="text-white text-lg">Loading dashboard...</div>
      </div>
    )
  }

  if (!user) {
    return null // Will redirect to login
  }

  return <StockAnalyticsDashboard onLogout={handleLogout} user={user} />
}