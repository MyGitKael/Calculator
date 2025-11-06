import React from 'react';

// Definição das Props (Propriedades) do componente
interface ButtonProps {
  children: React.ReactNode; // Conteúdo do botão (texto, ícone)
  onClick: () => void; // Função a ser executada no clique
  className?: string; // Classe CSS opcional para estilização
}

const Button: React.FC<ButtonProps> = ({ children, onClick, className = '' }) => {
  return (
    <button className={`calculator-button ${className}`} onClick={onClick}>
      {children}
    </button>
  );
};

export default Button;