'use client';
import { useState, useEffect, useMemo } from 'react';
import { DateRange } from 'react-day-picker';
import { format } from 'date-fns';
import type { AccountingData, DailyData } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar as CalendarIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Separator } from '@/components/ui/separator';

const calculateInsumos = (produccion_total: number) => {
    let maiz = 0, azucar = 0, polvo = 0, mantequilla = 0, manteca = 0, sal = 0;
    if (produccion_total >= 500 && produccion_total <= 900) { maiz = 25; azucar = 9; polvo = 8; mantequilla = 9; manteca = 4; sal = 0.7; }
    else if (produccion_total >= 1000 && produccion_total <= 1800) { maiz = 50; azucar = 18; polvo = 16; mantequilla = 18; manteca = 8; sal = 1.4; }
    else if (produccion_total >= 1900 && produccion_total <= 2700) { maiz = 75; azucar = 27; polvo = 24; mantequilla = 27; manteca = 12; sal = 2.1; }
    else if (produccion_total >= 2800 && produccion_total <= 3600) { maiz = 100; azucar = 36; polvo = 32; mantequilla = 36; manteca = 16; sal = 2.8; }
    const queso = produccion_total > 0 ? produccion_total / 330 : 0;
    return { maiz, azucar, polvo, mantequilla, manteca, sal, queso };
};

const StatItem = ({ label, value, unit, prefix }: { label: string; value: string | number; unit?: string; prefix?: string; }) => (
    <div className="flex justify-between items-center py-2 border-b last:border-b-0">
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="text-base font-semibold font-code text-right">
            {prefix && <span className="text-primary mr-1 text-lg">{prefix}</span>}{typeof value === 'number' ? new Intl.NumberFormat('es-CO', {maximumFractionDigits: 2}).format(value) : value} {unit}
        </p>
    </div>
);


export function StatisticsTab({ localId }: { localId: string }) {
    const [date, setDate] = useState<DateRange | undefined>({ from: new Date(), to: new Date() });
    const [allData, setAllData] = useState<AccountingData>({});

    useEffect(() => {
        const storedData = localStorage.getItem(`accounting_data_${localId}`);
        if (storedData) {
            setAllData(JSON.parse(storedData));
        }
    }, [localId]);

    const stats = useMemo(() => {
        const result = {
            suma_total_gastos: 0, numero_produccion_arepas: 0, prod_inicial: 0, prod_finaliza: 0,
            ventas_total_caja: 0,
            insumos: { maiz: 0, azucar: 0, polvo: 0, mantequilla: 0, manteca: 0, sal: 0, queso: 0 }
        };
        if (!date?.from) return result;
        const from = date.from;
        const to = date.to || from;

        for (let d = new Date(from); d <= to; d.setDate(d.getDate() + 1)) {
            const dateStr = format(d, 'yyyy-MM-dd');
            const dayData: DailyData | undefined = allData[dateStr];
            if (dayData) {
                const courtesyCost = dayData.production.prod_cortesia * 1000;
                result.suma_total_gastos += dayData.expenses.items.reduce((sum, item) => sum + item.value, 0) + courtesyCost;
                result.numero_produccion_arepas += dayData.production.prod_produccion;
                result.prod_inicial += dayData.production.prod_inicial;
                result.prod_finaliza += dayData.production.prod_finaliza;
                result.ventas_total_caja += dayData.sales.ventas_efectivo + dayData.sales.ventas_moneda + dayData.sales.ventas_plataformas;

                const dailyInsumos = calculateInsumos(dayData.production.prod_produccion);
                for (const key in result.insumos) {
                    result.insumos[key as keyof typeof result.insumos] += dailyInsumos[key as keyof typeof dailyInsumos];
                }
            }
        }
        return result;
    }, [date, allData]);

    const numero_venta_arepas = (stats.prod_inicial + stats.numero_produccion_arepas) - stats.prod_finaliza;
    const venta_de_arepas = numero_venta_arepas * 1000;
    const ganancia_real = venta_de_arepas - stats.suma_total_gastos;
    const ganancia_existente_caja = stats.ventas_total_caja;
    
    const insumos = stats.insumos;

    return (
        <Card>
            <CardHeader>
                <CardTitle>Estadísticas e Inventarios</CardTitle>
                <CardDescription>Seleccione un período para ver las estadísticas calculadas y el consumo de insumos.</CardDescription>
                <div className="pt-4">
                    <Popover>
                        <PopoverTrigger asChild>
                            <Button
                                id="date"
                                variant={"outline"}
                                className={cn("w-[300px] justify-start text-left font-normal", !date && "text-muted-foreground")}
                            >
                                <CalendarIcon className="mr-2 h-4 w-4" />
                                {date?.from ? (
                                    date.to ? (
                                        <>{format(date.from, "LLL dd, y")} - {format(date.to, "LLL dd, y")}</>
                                    ) : (
                                        format(date.from, "LLL dd, y")
                                    )
                                ) : (
                                    <span>Seleccione una fecha</span>
                                )}
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                            <Calendar
                                initialFocus
                                mode="range"
                                defaultMonth={date?.from}
                                selected={date}
                                onSelect={setDate}
                                numberOfMonths={2}
                            />
                        </PopoverContent>
                    </Popover>
                </div>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                <div className="space-y-2">
                    <h3 className="font-semibold text-lg text-primary border-b pb-2">Resumen Financiero</h3>
                    <StatItem label="Venta Total de Arepas" value={venta_de_arepas} prefix="$" />
                    <StatItem label="Suma Total de Gastos" value={stats.suma_total_gastos} prefix="$" />
                    <StatItem label="Utilidad (Venta - Gastos)" value={ganancia_real} prefix="$" />
                    <StatItem label="Dinero en Caja" value={ganancia_existente_caja} prefix="$" />
                </div>
                <div className="space-y-2">
                    <h3 className="font-semibold text-lg text-primary border-b pb-2">Resumen de Producción</h3>
                     <StatItem label="Número de Arepas Producidas" value={stats.numero_produccion_arepas} unit="uds" />
                    <StatItem label="Número de Arepas Vendidas" value={numero_venta_arepas} unit="uds" />
                </div>
            </CardContent>
            <CardFooter className="flex-col items-start gap-4 pt-6">
                <Separator />
                <h3 className="font-semibold text-lg text-primary">Consumo de Insumos (Período)</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-x-8 gap-y-2 w-full">
                    <StatItem label="Maíz" value={insumos.maiz} unit="Kg" />
                    <StatItem label="Azúcar" value={insumos.azucar} unit="Kg" />
                    <StatItem label="Polvo de Hornear" value={insumos.polvo} unit="Kg" />
                    <StatItem label="Mantequilla" value={insumos.mantequilla} unit="Kg" />
                    <StatItem label="Manteca" value={insumos.manteca} unit="Kg" />
                    <StatItem label="Sal" value={insumos.sal} unit="Kg" />
                    <StatItem label="Queso" value={insumos.queso} unit="Bloques" />
                </div>
            </CardFooter>
        </Card>
    );
}
