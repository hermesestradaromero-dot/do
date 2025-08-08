'use client';
import { Input } from '@/components/ui/input';
import React from 'react';

interface CurrencyInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange'> {
  value: number;
  onValueChange: (value: number) => void;
}

export const CurrencyInput = React.forwardRef<HTMLInputElement, CurrencyInputProps>(
  ({ value, onValueChange, ...props }, ref) => {
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const numValue = e.target.value.replace(/[^0-9]/g, '');
      onValueChange(Number(numValue));
    };

    const formattedValue = new Intl.NumberFormat('es-CO').format(value);

    return (
      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
        <Input
          ref={ref}
          type="text"
          inputMode="numeric"
          value={value === 0 ? '' : formattedValue}
          onChange={handleChange}
          className="pl-7 bg-white font-code"
          {...props}
        />
      </div>
    );
  }
);
CurrencyInput.displayName = 'CurrencyInput';
