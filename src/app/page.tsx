'use client';
import { useState, useEffect } from 'react';
import { PlusCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { CreateLocalDialog } from '@/components/CreateLocalDialog';
import type { Local } from '@/lib/types';
import Link from 'next/link';
import { Toaster } from '@/components/ui/toaster';

export default function Home() {
  const [isClient, setIsClient] = useState(false);
  const [locals, setLocals] = useState<Local[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  useEffect(() => {
    setIsClient(true);
    const storedLocals = localStorage.getItem('locals');
    if (storedLocals) {
      setLocals(JSON.parse(storedLocals));
    }
  }, []);

  const handleLocalCreated = (newLocal: Local) => {
    const updatedLocals = [...locals, newLocal];
    setLocals(updatedLocals);
    localStorage.setItem('locals', JSON.stringify(updatedLocals));
    setIsDialogOpen(false);
  };

  if (!isClient) {
    return <div className="flex items-center justify-center min-h-screen bg-background">Cargando...</div>;
  }

  return (
    <>
      <div className="min-h-screen bg-background w-full">
        <main className="container mx-auto p-4 md:p-8">
          <header className="flex items-center justify-between mb-8">
            <h1 className="text-3xl font-bold text-primary font-headline">LocalControl</h1>
            <Button onClick={() => setIsDialogOpen(true)}>
              <PlusCircle className="mr-2 h-4 w-4" />
              Crear Local
            </Button>
          </header>

          {locals.length === 0 ? (
            <div className="text-center py-20 border-2 border-dashed rounded-lg">
              <h2 className="text-2xl font-semibold text-gray-700">No hay locales creados</h2>
              <p className="text-muted-foreground mt-2 mb-6">Empieza por crear tu primer local para administrarlo.</p>
              <Button onClick={() => setIsDialogOpen(true)} size="lg">
                <PlusCircle className="mr-2 h-5 w-5" />
                Crear tu Primer Local
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {locals.map((local) => (
                <Link href={`/local/${local.id}/login`} key={local.id} passHref>
                  <Card className="hover:shadow-lg hover:border-primary transition-all duration-200 cursor-pointer h-full">
                    <CardHeader>
                      <CardTitle className="font-headline">{local.nombre_local}</CardTitle>
                      <CardDescription>Haz clic para acceder al panel de contabilidad.</CardDescription>
                    </CardHeader>
                  </Card>
                </Link>
              ))}
            </div>
          )}
          <CreateLocalDialog
            isOpen={isDialogOpen}
            onClose={() => setIsDialogOpen(false)}
            onLocalCreated={handleLocalCreated}
          />
        </main>
      </div>
      <Toaster />
    </>
  );
}
