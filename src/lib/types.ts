export interface Local {
  id: string;
  nombre_local: string;
  username: string;
  password_hash: string;
}

export interface SalesData {
  ventas_efectivo: number;
  ventas_moneda: number;
  ventas_plataformas: number;
}

export interface ProductionData {
  prod_inicial: number;
  prod_produccion: number;
  prod_cortesia: number;
  prod_finaliza: number;
}

export interface ExpenseItem {
  id: string;
  name: string;
  value: number;
}

export interface ExpensesData {
  items: ExpenseItem[];
}

export interface DailyData {
  sales: SalesData;
  production: ProductionData;
  expenses: ExpensesData;
}

export type AccountingData = Record<string, DailyData>;

export type ExpenseCategory = {
  id: string;
  name: string;
};
