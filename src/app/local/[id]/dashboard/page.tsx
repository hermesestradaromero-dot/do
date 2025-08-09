'use client';

import { useState, useEffect, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { Local, DailyData, SalesData, ProductionData, ExpensesData, ExpenseCategory, ExpenseItem } from '@/lib/types';
import { SalesTab } from '@/components/accounting/SalesTab';
import { ProductionTab } from '@/components/accounting/ProductionTab';
import { ExpensesTab } from '@/components/accounting/ExpensesTab';
import { StatisticsTab } from '@/components/accounting/StatisticsTab';
import { Calendar as CalendarIcon, LogOut, FileSpreadsheet, DollarSign, Package, BarChart2 } from 'lucide-react';

const getInitialDailyData = (expenseCategories: ExpenseCategory[]): DailyData => ({
  sales: { ventas_efectivo: 0, ventas_moneda: 0, ventas_plataformas: 0 },
  production: { prod_inicial: 0, prod_produccion: 0, prod_cortesia: 0, prod_finaliza: 0 },
  expenses: { 
    items: expenseCategories.map(cat => ({ id: cat.id, name: cat.name, value: 0 }))
  },
});

export default function DashboardPage() {
  const params = useParams();
  const router = useRouter();
  const localId = params.id as string;
  
  const [isClient, setIsClient] = useState(false);
  const [local, setLocal] = useState<Local | null>(null);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [dailyData, setDailyData] = useState<DailyData | null>(null);
  const [expenseCategories, setExpenseCategories] = useState<ExpenseCategory[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const todayStr = useMemo(() => format(currentDate, 'yyyy-MM-dd'), [currentDate]);

  useEffect(() => {
    setIsClient(true);
    const storedLocals = localStorage.getItem('locals');
    if (storedLocals) {
      const locals: Local[] = JSON.parse(storedLocals);
      setLocal(locals.find((l) => l.id === localId) || null);
    }
    
    const storedCategories = localStorage.getItem(`expense_categories_${localId}`);
    const initialCategories = [{ id: 'turno', name: 'Turnos' }, { id: 'transporte', name: 'Transporte' }];
    const parsedCategories = storedCategories ? JSON.parse(storedCategories) : initialCategories;
    setExpenseCategories(parsedCategories);
    if (!storedCategories) {
        localStorage.setItem(`expense_categories_${localId}`, JSON.stringify(initialCategories));
    }

    const storedAccountingData = localStorage.getItem(`accounting_data_${localId}`);
    const accountingData = storedAccountingData ? JSON.parse(storedAccountingData) : {};
    const todayData = accountingData[todayStr];
    
    setDailyData(todayData || getInitialDailyData(parsedCategories));

  }, [localId, todayStr]);

  const handleDataChange = (data: Partial<DailyData>) => {
    setDailyData(prev => prev ? { ...prev, ...data } : null);
  };
  
  const handleSalesChange = (salesData: SalesData) => handleDataChange({ sales: salesData });
  const handleProductionChange = (productionData: ProductionData) => handleDataChange({ production: productionData });
  const handleExpensesChange = (expensesData: ExpensesData) => handleDataChange({ expenses: expensesData });
  
  const handleNewExpenseCategory = (name: string) => {
    const newCategory: ExpenseCategory = { id: crypto.randomUUID(), name };
    const updatedCategories = [...expenseCategories, newCategory];
    setExpenseCategories(updatedCategories);
    localStorage.setItem(`expense_categories_${localId}`, JSON.stringify(updatedCategories));
    
    setDailyData(prev => {
        if (!prev) return null;
        const newExpenseItem: ExpenseItem = { ...newCategory, value: 0 };
        return {
            ...prev,
            expenses: {
                ...prev.expenses,
                items: [...prev.expenses.items, newExpenseItem]
            }
        };
    });
  };

  const handleSave = () => {
    if (!dailyData || !localId) return;
    setIsSaving(true);
    
    const storedAccountingData = localStorage.getItem(`accounting_data_${localId}`);
    const accountingData = storedAccountingData ? JSON.parse(storedAccountingData) : {};
    accountingData[todayStr] = dailyData;
    localStorage.setItem(`accounting_data_${localId}`, JSON.stringify(accountingData));

    setTimeout(() => {
      setIsSaving(false);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 2000);
    }, 1000);
  };

  const handleLogout = () => {
    sessionStorage.removeItem(`local_auth_${localId}`);
    router.push(`/local/${localId}/login`);
  };

  if (!isClient || !local || !dailyData) {
    return <div className="flex items-center justify-center min-h-screen bg-background">Cargando panel de control...</div>;
  }

  const formattedDate = format(currentDate, "eeee, dd 'de' MMMM 'de' yyyy", { locale: es });

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-card border-b sticky top-0 z-10">
        <div className="container mx-auto p-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-primary font-headline">{local.nombre_local}</h1>
            <p className="text-sm text-muted-foreground flex items-center">
              <CalendarIcon className="mr-2 h-4 w-4" />
              {formattedDate}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button 
                onClick={handleSave} 
                disabled={isSaving || saveSuccess}
                className={saveSuccess ? 'bg-green-500 hover:bg-green-600' : ''}
            >
              {isSaving ? 'Guardando...' : saveSuccess ? 'Valores Guardados' : 'Registrar'}
            </Button>
            <Button variant="outline" size="icon" onClick={handleLogout} aria-label="Cerrar sesión">
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto p-4">
        <Tabs defaultValue="sales" className="w-full">
          <TabsList className="h-auto flex-wrap md:grid md:grid-cols-4 md:h-10">
            <TabsTrigger value="sales" className="flex-1"><DollarSign className="mr-2 h-4 w-4"/>Ventas</TabsTrigger>
            <TabsTrigger value="production" className="flex-1"><FileSpreadsheet className="mr-2 h-4 w-4"/>Producción</TabsTrigger>
            <TabsTrigger value="expenses" className="flex-1"><Package className="mr-2 h-4 w-4"/>Gastos</TabsTrigger>
            <TabsTrigger value="stats" className="flex-1"><BarChart2 className="mr-2 h-4 w-4"/>Estadísticas</TabsTrigger>
          </TabsList>
          
          <TabsContent value="sales" className="mt-4">
            <SalesTab data={dailyData.sales} onChange={handleSalesChange} />
          </TabsContent>
          <TabsContent value="production" className="mt-4">
            <ProductionTab data={dailyData.production} onChange={handleProductionChange} />
          </TabsContent>
          <TabsContent value="expenses" className="mt-4">
            <ExpensesTab 
                data={dailyData.expenses} 
                productionCourtesy={dailyData.production.prod_cortesia}
                onChange={handleExpensesChange}
                onNewCategory={handleNewExpenseCategory}
             />
          </TabsContent>
          <TabsContent value="stats" className="mt-4">
            <StatisticsTab localId={localId} />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
