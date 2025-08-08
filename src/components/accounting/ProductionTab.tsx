'use client';
import type { ProductionData } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';

interface ProductionTabProps {
  data: ProductionData;
  onChange: (data: ProductionData) => void;
}

const NumberInput = ({ value, onChange, ...props }: { value: number; onChange: (value: number) => void } & React.InputHTMLAttributes<HTMLInputElement>) => {
    return (
        <Input 
            type="number"
            value={value === 0 ? '' : value}
            onChange={(e) => onChange(parseInt(e.target.value, 10) || 0)}
            min="0"
            className="bg-white [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none font-code"
            {...props}
        />
    )
}

export function ProductionTab({ data, onChange }: ProductionTabProps) {
  const handleValueChange = (field: keyof ProductionData, value: number) => {
    onChange({ ...data, [field]: value });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Registro de Producción</CardTitle>
        <CardDescription>Ingrese los datos de producción de arepas para el día actual.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="space-y-2">
                <Label htmlFor="prod_inicial">Inventario Inicial</Label>
                <NumberInput
                    id="prod_inicial"
                    value={data.prod_inicial}
                    onChange={(value) => handleValueChange('prod_inicial', value)}
                />
            </div>
            <div className="space-y-2">
                <Label htmlFor="prod_produccion">Producción del Día</Label>
                <NumberInput
                    id="prod_produccion"
                    value={data.prod_produccion}
                    onChange={(value) => handleValueChange('prod_produccion', value)}
                />
            </div>
            <div className="space-y-2">
                <Label htmlFor="prod_cortesia">Cortesías (unidades)</Label>
                <NumberInput
                    id="prod_cortesia"
                    value={data.prod_cortesia}
                    onChange={(value) => handleValueChange('prod_cortesia', value)}
                />
            </div>
            <div className="space-y-2">
                <Label htmlFor="prod_finaliza">Inventario Final</Label>
                <NumberInput
                    id="prod_finaliza"
                    value={data.prod_finaliza}
                    onChange={(value) => handleValueChange('prod_finaliza', value)}
                />
            </div>
        </div>
      </CardContent>
    </Card>
  );
}
