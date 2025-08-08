'use client';
import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Toaster } from '@/components/ui/toaster';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const params = useParams();
  const [isVerified, setIsVerified] = useState(false);
  const localId = params.id as string;

  useEffect(() => {
    const isAuthenticated = sessionStorage.getItem(`local_auth_${localId}`) === 'true';
    if (!isAuthenticated) {
      router.push(`/local/${localId}/login`);
    } else {
      setIsVerified(true);
    }
  }, [localId, router]);

  if (!isVerified) {
    return <div className="flex items-center justify-center min-h-screen bg-background">Verificando acceso...</div>;
  }

  return (
    <>
      {children}
      <Toaster />
    </>
  );
}
