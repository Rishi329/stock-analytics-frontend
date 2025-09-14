'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { onAuthStateChanged } from 'firebase/auth';
import { initFirebase } from '@/lib/firebase-client';
import AuthForm from '@/components/AuthForm';

export default function Home() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    let unsubscribe: (() => void) | undefined;
    
    const setupAuth = async () => {
      const { auth } = await initFirebase();
      unsubscribe = onAuthStateChanged(auth, (user: any) => {
        if (user) {
          router.push('/dashboard');
        } else {
          setUser(null);
        }
        setLoading(false);
      });
    };
    
    setupAuth();
    
    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-lg text-muted-foreground">Loading...</div>
      </div>
    );
  }

  return <AuthForm />;
}