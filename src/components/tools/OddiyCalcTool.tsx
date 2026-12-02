'use client';

import { useState } from 'react';
import { Delete } from 'lucide-react';

const BUTTONS = [
  ['C', '(', ')', '/'],
  ['7', '8', '9', '*'],
  ['4', '5', '6', '-'],
  ['1', '2', '3', '+'],
  ['0', '.', '%', '='],
];

function safeEvaluate(expr: string): string {
  const cleaned = expr.replace(/[^0-9+\-*/().%\s]/g, '').trim();
  if (!cleaned) return '0';
  // Foizni bo'lishga aylantirish (masalan: 50% -> (50/100))
  const withPercent = cleaned.replace(/(\d+(?:\.\d+)?)%/g, '($1/100)');
  const result = Function(`"use strict"; return (${withPercent});`)();
  if (typeof result !== 'number' || !Number.isFinite(result)) {
    return 'Xato';
  }
  return String(Number(result.toFixed(8)));
}

export default function OddiyCalcTool() {
  const [expression, setExpression] = useState<string>('');
  const [result, setResult] = useState<string>('0');

  const handlePress = (btn: string) => {
    if (btn === 'C') {
      setExpression('');
      setResult('0');
      return;
    }

    if (btn === '=') {
      const calc = safeEvaluate(expression);
      setResult(calc);
      if (calc !== 'Xato') {
        setExpression(calc);
      }
      return;
    }

    const nextExpr = expression + btn;
    setExpression(nextExpr);
    const preview = safeEvaluate(nextExpr);
    if (preview !== 'Xato') {
      setResult(preview);
    }
  };

  const handleBackspace = () => {
    if (!expression) return;
    const nextExpr = expression.slice(0, -1);
    setExpression(nextExpr);
    setResult(nextExpr ? safeEvaluate(nextExpr) : '0');
  };

  return (
    <div className="max-w-md mx-auto bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm space-y-4">
      {/* Ekran */}
      <div className="bg-slate-900 text-white rounded-xl p-4 text-right space-y-1">
        <div className="text-xs text-slate-400 min-h-4 break-all">
          {expression || '0'}
        </div>
        <div className="text-2xl sm:text-3xl font-extrabold break-all">
          {result}
        </div>
      </div>

      {/* Orqaga o'chirish */}
      <div className="flex justify-end">
        <button
          type="button"
          onClick={handleBackspace}
          className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700"
        >
          <Delete className="w-4 h-4" />
          <span>O‘chirish</span>
        </button>
      </div>

      {/* Tugmalar */}
      <div className="grid grid-cols-4 gap-2.5">
        {BUTTONS.flat().map((btn) => {
          const isEqual = btn === '=';
          const isOp = ['/', '*', '-', '+', '%'].includes(btn);
          const isClear = btn === 'C';

          return (
            <button
              key={btn}
              type="button"
              onClick={() => handlePress(btn)}
              className={`py-4 rounded-xl text-base sm:text-lg font-bold transition-transform active:scale-95 ${
                isEqual
                  ? 'bg-blue-600 hover:bg-blue-700 text-white'
                  : isClear
                    ? 'bg-rose-50 hover:bg-rose-100 text-rose-600'
                    : isOp
                      ? 'bg-blue-50 hover:bg-blue-100 text-blue-700'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-900'
              }`}
            >
              {btn}
            </button>
          );
        })}
      </div>
    </div>
  );
}
