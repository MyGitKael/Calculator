import React from 'react';

// Definição das Props
interface DisplayProps {
  value: string; // O valor atual a ser exibido (resultado)
  history: string; // O histórico de operações (ex: "10 +")
}

const Display: React.FC<DisplayProps> = ({ value, history }) => {
  return (
    <div className="calculator-display">
      <div className="history">{history}</div>
      <div className="current-value">{value}</div>
    </div>
  );
};

export default Display;