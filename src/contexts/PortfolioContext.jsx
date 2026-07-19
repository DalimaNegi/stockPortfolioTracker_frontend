// src/context/PortfolioContext.js
import React, { createContext, useContext, useState } from 'react';

const PortfolioContext = createContext();

export const usePortfolio = () => useContext(PortfolioContext);

export const PortfolioProvider = ({ children }) => {
  const [portfolio, setPortfolio] = useState([]);

  const addToPortfolio = (stock) => {
    const alreadyExists = portfolio.find(item => item.symbol === stock.symbol);
    if (!alreadyExists) {
      setPortfolio(prev => [...prev, stock]);
    }
  };

  return (
    <PortfolioContext.Provider value={{ portfolio, addToPortfolio }}>
      {children}
    </PortfolioContext.Provider>
  );
};
