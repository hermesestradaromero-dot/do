'use client';

import { useMemo } from 'react';
import type { SalesData } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { CurrencyInput } from '@/components/CurrencyInput';

interface SalesTabProps {
  data: SalesData;
  onChange: (data: SalesData) => void;
}

export function SalesTab({ data, onChange }: SalesTabProps) {
  
  const handleValueChange = (field: keyof SalesData, value: number) => {
    onChange({ ...data, [field]: value });
  };

  const total = useMemo(() => {
    return data.ventas_efectivo + data.ventas_moneda + data.ventas_plataformas;
  }, [data]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Registro de Ventas</CardTitle>
        <CardDescription>Ingrese los valores de venta para el día actual. El total se calcula automáticamente.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
                <Label htmlFor="ventas_efectivo">Ventas en Efectivo</Label>
                <CurrencyInput
                    id="ventas_efectivo"
                    value={data.ventas_efectivo}
                    onValueChange={(value) => handleValueChange('ventas_efectivo', value)}
                />
            </div>
            <div className="space-y-2">
                <Label htmlFor="ventas_moneda">Ventas en Moneda/Otros</Label>
                <CurrencyInput
                    id="ventas_moneda"
                    value={data.ventas_moneda}
                    onValueChange={(value) => handleValueChange('ventas_moneda', value)}
                />
            </div>
            <div className="space-y-2">
                <Label htmlFor="ventas_plataformas">Ventas en Plataformas</Label>
                <CurrencyInput
                    id="ventas_plataformas"
                    value={data.ventas_plataformas}
                    onValueChange={(value) => handleValueChange('ventas_plataformas', value)}
                />
            </div>
        </div>
        <div className="border-t pt-6 mt-6">
            <div className="flex justify-between items-center">
                <p className="text-lg font-semibold">Total en Caja</p>
                <p className="text-2xl font-bold text-primary font-code">
                    ${new Intl.NumberFormat('es-CO').format(total)}
                </p>
            </div>
        </div>
      </CardContent>
    </Card>
  );
}
