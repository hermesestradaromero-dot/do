'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import type { Local } from '@/lib/types';

const formSchema = z.object({
  nombre_local: z.string().min(2, {
    message: 'El nombre del local debe tener al menos 2 caracteres.',
  }),
  username: z.string().min(4, {
    message: 'El nombre de usuario debe tener al menos 4 caracteres.',
  }),
  password: z.string().min(6, {
    message: 'La contraseña debe tener al menos 6 caracteres.',
  }),
});

interface CreateLocalDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onLocalCreated: (local: Local) => void;
}

export function CreateLocalDialog({ isOpen, onClose, onLocalCreated }: CreateLocalDialogProps) {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      nombre_local: '',
      username: '',
      password: '',
    },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    const newLocal: Local = {
      id: crypto.randomUUID(),
      nombre_local: values.nombre_local,
      username: values.username,
      password_hash: values.password, // This is NOT a hash, for demonstration only.
    };
    onLocalCreated(newLocal);
    form.reset();
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="font-headline">Crear Nuevo Local</DialogTitle>
          <DialogDescription>
            Ingresa los detalles para configurar un nuevo local. Las credenciales se usarán para acceder a su panel de contabilidad.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
            <FormField
              control={form.control}
              name="nombre_local"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nombre del Local</FormLabel>
                  <FormControl>
                    <Input placeholder="Ej: Arepas El Parche" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="username"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nombre de Usuario del Local</FormLabel>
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
                  <FormLabel>Contraseña del Local</FormLabel>
                  <FormControl>
                    <Input type="password" placeholder="******" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="button" variant="ghost" onClick={onClose}>Cancelar</Button>
              <Button type="submit">Crear Local</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
