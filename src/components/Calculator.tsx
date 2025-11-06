import React, { useEffect, useMemo, useRef, useState } from 'react';
import Display from './Display';
import Button from './Button';

type Operator = '+' | '-' | '×' | '÷' | null;

function formatNumber(n: string) {
  // Formatação leve para exibição (agrupa milhares, mantém decimais)
  if (n === '' || n === '-' || n === '.') return n;
  const num = Number(n);
  if (!isFinite(num)) return n;
  const [int, dec = ''] = n.split('.');
  const intFormatted = Number(int).toLocaleString('pt-BR');
  return dec ? `${intFormatted},${dec}` : intFormatted;
}

function toNumberStr(input: string) {
  // Normaliza vírgula -> ponto, remove espaços de formatação
  return input.replace(/\s/g, '').replace(',', '.');
}

const Calculator: React.FC = () => {
  const [current, setCurrent] = useState<string>('0');
  const [previous, setPrevious] = useState<string | null>(null);
  const [operator, setOperator] = useState<Operator>(null);
  const [overwrite, setOverwrite] = useState<boolean>(true); // próximo dígito substitui atual
  const containerRef = useRef<HTMLDivElement>(null);

  const history = useMemo(() => {
    if (previous !== null && operator) {
      return `${formatNumber(previous)} ${operator}`;
    }
    return '';
  }, [previous, operator]);

  function inputDigit(d: string) {
    setCurrent((prev) => {
      if (overwrite) {
        setOverwrite(false);
        return d;
      }
      if (prev === '0') return d;
      return prev + d;
    });
  }

  function inputDot() {
    setCurrent((prev) => {
      if (overwrite) {
        setOverwrite(false);
        return '0.';
      }
      if (prev.includes('.')) return prev;
      return prev + '.';
    });
  }

  function clearAll() {
    setCurrent('0');
    setPrevious(null);
    setOperator(null);
    setOverwrite(true);
  }

  function backspace() {
    setCurrent((prev) => {
      if (overwrite) return '0';
      if (prev.length <= 1 || (prev.length === 2 && prev.startsWith('-'))) {
        return '0';
      }
      return prev.slice(0, -1);
    });
  }

  function toggleSign() {
    setCurrent((prev) => {
      if (prev === '0') return '0';
      return prev.startsWith('-') ? prev.slice(1) : '-' + prev;
    });
  }

  function percent() {
    setCurrent((prev) => {
      const val = Number(prev);
      if (!isFinite(val)) return prev;
      return String(val / 100);
    });
    setOverwrite(true);
  }

  function pickOperation(op: Operator) {
    if (operator && !overwrite) {
      // Se já existe operador e valor atual foi digitado, calcula primeiro
      evaluate();
      setOperator(op);
      return;
    }
    setOperator(op);
    setPrevious(current);
    setOverwrite(true);
  }

  function calc(aStr: string, bStr: string, op: Operator): string {
    const a = Number(aStr);
    const b = Number(bStr);
    if (!isFinite(a) || !isFinite(b) || op === null) return aStr;
    let res: number;
    switch (op) {
      case '+':
        res = a + b;
        break;
      case '-':
        res = a - b;
        break;
      case '×':
        res = a * b;
        break;
      case '÷':
        if (b === 0) return 'NaN';
        res = a / b;
        break;
      default:
        res = a;
    }
    // Evita ruídos de ponto flutuante e limita casas
    const str = String(Number(res.toFixed(12)));
    return str;
  }

  function evaluate() {
    setCurrent((curr) => {
      if (previous === null || operator === null) return curr;
      const res = calc(previous, curr, operator);
      setPrevious(null);
      setOperator(null);
      setOverwrite(true);
      return res;
    });
  }

  // Suporte ao teclado
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const key = e.key;
      if (/\d/.test(key)) {
        e.preventDefault();
        inputDigit(key);
        return;
      }
      if (key === '.' || key === ',') {
        e.preventDefault();
        inputDot();
        return;
      }
      if (key === '+' || key === '-') {
        e.preventDefault();
        pickOperation(key as Operator);
        return;
      }
      if (key === '*' ) {
        e.preventDefault();
        pickOperation('×');
        return;
      }
      if (key === '/') {
        e.preventDefault();
        pickOperation('÷');
        return;
      }
      if (key === 'Enter' || key === '=') {
        e.preventDefault();
        evaluate();
        return;
      }
      if (key === 'Backspace') {
        e.preventDefault();
        backspace();
        return;
      }
      if (key === 'Delete') {
        e.preventDefault();
        clearAll();
        return;
      }
      if (key === '%') {
        e.preventDefault();
        percent();
        return;
      }
    }
    const node = containerRef.current ?? window;
    node.addEventListener('keydown', onKey as any);
    return () => node.removeEventListener('keydown', onKey as any);
  }, [operator, previous, overwrite]);

  // UI de botões (grade semelhante à calculadora do Google)
  return (
    <div
      ref={containerRef}
      className="calculator-container"
      style={{
        width: 320,
        margin: '0 auto',
        padding: 12,
        borderRadius: 16,
        border: '1px solid #e5e7eb',
        boxShadow: '0 8px 24px rgba(0,0,0,0.06)',
        background: '#fff',
        userSelect: 'none',
        fontFamily: 'Inter, system-ui, Avenir, Helvetica, Arial, sans-serif',
      }}
      tabIndex={0}
      aria-label="Calculadora"
    >
      <Display value={formatNumber(current)} history={history} />
      <div
        className="calculator-grid"
        style={{
          marginTop: 12,
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 8,
        }}
      >
        <Button className="accent" onClick={clearAll}>AC</Button>
        <Button className="accent" onClick={toggleSign}>+/-</Button>
        <Button className="accent" onClick={percent}>%</Button>
        <Button className="op" onClick={() => pickOperation('÷')}>÷</Button>

        <Button onClick={() => inputDigit('7')}>7</Button>
        <Button onClick={() => inputDigit('8')}>8</Button>
        <Button onClick={() => inputDigit('9')}>9</Button>
        <Button className="op" onClick={() => pickOperation('×')}>×</Button>

        <Button onClick={() => inputDigit('4')}>4</Button>
        <Button onClick={() => inputDigit('5')}>5</Button>
        <Button onClick={() => inputDigit('6')}>6</Button>
        <Button className="op" onClick={() => pickOperation('-')}>−</Button>

        <Button onClick={() => inputDigit('1')}>1</Button>
        <Button onClick={() => inputDigit('2')}>2</Button>
        <Button onClick={() => inputDigit('3')}>3</Button>
        <Button className="op" onClick={() => pickOperation('+')}>+</Button>

        <Button onClick={backspace}>⌫</Button>
        <Button onClick={() => inputDigit('0')}>0</Button>
        <Button onClick={inputDot}>.</Button>
        <Button className="equals" onClick={evaluate}>=</Button>
      </div>
      {/* Estilos mínimos para os componentes existentes */}
      <style>{`
        .calculator-display {
          background: #f8fafc;
          border-radius: 12px;
          padding: 12px;
          min-height: 64px;
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          justify-content: center;
          overflow: hidden;
        }
        .calculator-display .history {
          color: #64748b;
          font-size: 12px;
          line-height: 1;
          margin-bottom: 6px;
          min-height: 14px;
        }
        .calculator-display .current-value {
          color: #0f172a;
          font-size: 28px;
          font-variant-numeric: tabular-nums;
          word-break: break-all;
        }
        .calculator-button {
          height: 56px;
          border-radius: 12px;
          border: none;
          background: #f1f5f9;
          font-size: 18px;
          cursor: pointer;
          transition: transform .02s ease, background .15s ease;
        }
        .calculator-button:hover { background: #e2e8f0; }
        .calculator-button:active { transform: scale(0.98); }
        .calculator-button.op { background: #fef3c7; }
        .calculator-button.op:hover { background: #fde68a; }
        .calculator-button.accent { background: #e0e7ff; }
        .calculator-button.accent:hover { background: #c7d2fe; }
        .calculator-button.equals {
          background: #4f46e5;
          color: white;
        }
        .calculator-button.equals:hover { background: #4338ca; }
      `}</style>
    </div>
  );
};

export default Calculator;
