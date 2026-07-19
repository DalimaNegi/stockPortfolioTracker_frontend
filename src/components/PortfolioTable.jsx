import React from 'react';
import { usePortfolio } from '../contexts/PortfolioContext';

const PortfolioTable = () => {
  const { portfolio } = usePortfolio();

  return (
    <tbody>
      {portfolio.length > 0 ? (
        portfolio.map((stock, idx) => (
          <tr key={idx} className="border-b hover:bg-gray-50">
            <td className="py-2 px-4 font-medium">{stock.name}</td>
            <td className="py-2 px-4">{stock.symbol}</td>
            <td className="py-2 px-4">₹{stock.price?.toFixed(2) || 'N/A'}</td>
            <td className="py-2 px-4">₹{stock.open ?? 'N/A'}</td>
            <td className="py-2 px-4">₹{stock.high ?? 'N/A'}</td>
            <td className="py-2 px-4">₹{stock.low ?? 'N/A'}</td>
            <td className="py-2 px-4">₹{stock.close ?? 'N/A'}</td>
          </tr>
        ))
      ) : (
        <tr>
          <td className="text-center p-4 text-gray-500" colSpan={7}>
            No stocks added yet.
          </td>
        </tr>
      )}
    </tbody>
  );
};

export default PortfolioTable;
