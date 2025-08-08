'use client';
import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import type { Local } from '@/lib/types';
import { Toaster } from '@/components/ui/toaster';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { Skeleton } from '@/components/ui/skeleton';

const loginSchema = z.object({
  username: z.string().min(1, { message: 'El nombre de usuario es requerido.' }),
  password: z.string().min(1, { message: 'La contraseña es requerida.' }),
});

export default function LocalLoginPage() {
  const router = useRouter();
  const params = useParams();
  const { toast } = useToast();
  const [local, setLocal] = useState<Local | null>(null);
  const [isClient, setIsClient] = useState(false);
  const localId = params.id as string;

  useEffect(() => {
    setIsClient(true);
    const storedLocals = localStorage.getItem('locals');
    if (storedLocals) {
      const locals: Local[] = JSON.parse(storedLocals);
      const currentLocal = locals.find((l) => l.id === localId);
      if (currentLocal) {
        setLocal(currentLocal);
      } else {
        router.push('/');
      }
    } else {
      router.push('/');
    }
  }, [localId, router]);

  const form = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: '', password: '' },
  });

  function onSubmit(values: z.infer<typeof loginSchema>) {
    if (local && values.username === local.username && values.password === local.password_hash) {
      sessionStorage.setItem(`local_auth_${localId}`, 'true');
      toast({
        title: 'Inicio de sesión exitoso',
        description: `Bienvenido a ${local.nombre_local}.`,
      });
      router.push(`/local/${localId}/dashboard`);
    } else {
      toast({
        variant: 'destructive',
        title: 'Error de autenticación',
        description: 'Nombre de usuario o contraseña incorrectos.',
      });
    }
  }
  
  if (!isClient || !local) {
    return (
        <div className="flex items-center justify-center min-h-screen bg-background">
            <Card className="w-full max-w-md">
              <CardHeader>
                <Skeleton className="h-8 w-3/4 mx-auto"/>
                <Skeleton className="h-4 w-1/2 mx-auto mt-2"/>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Skeleton className="h-4 w-1/4"/>
                  <Skeleton className="h-10 w-full"/>
                </div>
                <div className="space-y-2">
                  <Skeleton className="h-4 w-1/4"/>
                  <Skeleton className="h-10 w-full"/>
                </div>
                <Skeleton className="h-10 w-full"/>
              </CardContent>
            </Card>
            <Toaster />
        </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-background p-4">
      <Card className="w-full max-w-md shadow-2xl">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-headline text-primary">Iniciar Sesión</CardTitle>
          <CardDescription>Accede al panel de contabilidad de <br/><span className="font-bold">{local.nombre_local}</span></CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="username"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nombre de Usuario</FormLabel>
                    <FormControl>
                      <Input placeholder="usuario_local" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Contraseña</FormLabel>
                    <FormControl>
                      <Input type="password" placeholder="******" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full">
                Acceder
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
      <Button variant="link" asChild className="mt-4">
        <Link href="/">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Volver a la lista de locales
        </Link>
      </Button>
      <Toaster />
    </div>
  );
}
