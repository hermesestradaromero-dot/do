'use client';
import { useState, useMemo } from 'react';
import type { ExpensesData } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { CurrencyInput } from '@/components/CurrencyInput';
import { PlusCircle } from 'lucide-react';

interface ExpensesTabProps {
  data: ExpensesData;
  productionCourtesy: number;
  onChange: (data: ExpensesData) => void;
  onNewCategory: (name: string) => void;
}

export function ExpensesTab({ data, productionCourtesy, onChange, onNewCategory }: ExpensesTabProps) {
  const [newCategory, setNewCategory] = useState('');

  const handleItemValueChange = (id: string, value: number) => {
    const updatedItems = data.items.map(item => item.id === id ? { ...item, value } : item);
    onChange({ items: updatedItems });
  };

  const handleAddNewCategory = () => {
    if (newCategory.trim()) {
      onNewCategory(newCategory.trim());
      setNewCategory('');
    }
  };

  const courtesyCost = useMemo(() => productionCourtesy * 1000, [productionCourtesy]);

  const totalExpenses = useMemo(() => {
    const itemsTotal = data.items.reduce((sum, item) => sum + item.value, 0);
    return itemsTotal + courtesyCost;
  }, [data.items, courtesyCost]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Registro de Gastos</CardTitle>
        <CardDescription>Ingrese los gastos del día. Puede añadir nuevas categorías de gastos.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4">
          <div className="p-4 border rounded-md bg-accent/20">
            <div className="flex justify-between items-center">
              <Label>Costo de Cortesías (Producción)</Label>
              <span className="font-semibold font-code">${new Intl.NumberFormat('es-CO').format(courtesyCost)}</span>
            </div>
            <p className="text-xs text-muted-foreground">Calculado como {productionCourtesy} unidades × $1,000 COP.</p>
          </div>
          {data.items.map(item => (
            <div key={item.id} className="space-y-2">
              <Label htmlFor={`expense-${item.id}`}>{item.name}</Label>
              <CurrencyInput
                id={`expense-${item.id}`}
                value={item.value}
                onValueChange={(value) => handleItemValueChange(item.id, value)}
              />
            </div>
          ))}
        </div>
        <div className="flex gap-2 items-end">
            <div className="flex-grow space-y-2">
                <Label htmlFor="new-category">Nueva Categoría de Gasto</Label>
                <Input
                    id="new-category"
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    placeholder="Ej: Mantenimiento"
                    className="bg-white"
                />
            </div>
            <Button onClick={handleAddNewCategory} type="button">
                <PlusCircle className="mr-2 h-4 w-4" /> Añadir
            </Button>
        </div>
        <div className="border-t pt-6 mt-6">
            <div className="flex justify-between items-center">
                <p className="text-lg font-semibold">Total de Gastos</p>
                <p className="text-2xl font-bold text-primary font-code">
                    ${new Intl.NumberFormat('es-CO').format(totalExpenses)}
                </p>
            </div>
        </div>
      </CardContent>
    </Card>
  );
}
