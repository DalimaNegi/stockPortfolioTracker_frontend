import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from './Navbar';
import InfoCard from './InfoCard';
import serverApi from './utils/ApiHandler';

const Portfolio = () => {
  const navigate = useNavigate();
  const [portfolio, setPortfolio] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchUserStocks = async () => {
    try {
      const response = await serverApi.get("/user/stocks");
      const stocks = response.data?.stocks || [];
      setPortfolio(stocks);
    } catch (err) {
      console.error("Failed to fetch user stocks:", err.response?.data || err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUserStocks();
  }, []);

  const getPercentChange = (stock) => {
    if (typeof stock.open === 'number' && stock.open !== 0 && typeof stock.price === 'number') {
      return ((stock.price - stock.open) / stock.open) * 100;
    }
    return null;
  };

  const sortedPortfolio = portfolio.map(stock => ({
    ...stock,
    percentChange: getPercentChange(stock)
  })).filter(stock => stock.percentChange !== null);

  const topGainers = [...sortedPortfolio]
    .sort((a, b) => b.percentChange - a.percentChange)
    .slice(0, 3);

  const topLosers = [...sortedPortfolio]
    .sort((a, b) => a.percentChange - b.percentChange)
    .slice(0, 3);

  return (
    <div className="min-h-screen bg-slate-100">
      <Navbar />
      <InfoCard />

      <div className="flex flex-col lg:flex-row p-6 gap-6">
        {/* Main Portfolio Table */}
        <div className="lg:w-3/4">
          <h2 className="text-2xl font-bold mb-4">My Portfolio</h2>
          <div className="overflow-x-auto bg-white rounded-xl shadow p-4">
            {loading ? (
              <p className="text-center text-gray-500">Loading portfolio...</p>
            ) : (
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="bg-gray-950 text-gray-200">
                    <th className="py-2 px-4 text-left">Name</th>
                    <th className="py-2 px-4 text-left">Symbol</th>
                    <th className="py-2 px-4 text-left">Price</th>
                    <th className="py-2 px-4 text-left">Open</th>
                    <th className="py-2 px-4 text-left">High</th>
                    <th className="py-2 px-4 text-left">Low</th>
                    <th className="py-2 px-4 text-left">Previous Close</th>
                  </tr>
                </thead>
                <tbody>
                  {portfolio.length > 0 ? (
                    portfolio.map((stock, idx) => (
                      <tr key={idx} className="border-b hover:bg-gray-50">
                        <td className="py-2 px-4 font-medium text-cyan-600">
                          {stock.name}
                        </td>
                        <td className="py-2 px-4">{stock.symbol}</td>
                        <td className="py-2 px-4">
                          {typeof stock.price === 'number' ? `₹${stock.price.toFixed(2)}` : 'N/A'}
                        </td>
                        <td className="py-2 px-4">
                          {typeof stock.open === 'number' ? `₹${stock.open.toFixed(2)}` : 'N/A'}
                        </td>
                        <td className="py-2 px-4">
                          {typeof stock.high === 'number' ? `₹${stock.high.toFixed(2)}` : 'N/A'}
                        </td>
                        <td className="py-2 px-4">
                          {typeof stock.low === 'number' ? `₹${stock.low.toFixed(2)}` : 'N/A'}
                        </td>
                        <td className="py-2 px-4">
                          {typeof stock.close === 'number' ? `₹${stock.close.toFixed(2)}` : 'N/A'}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={7} className="text-center p-4 text-gray-500">
                        No stocks added yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="lg:w-1/4 space-y-4">
          <div className="bg-white p-4 rounded shadow border border-gray-200">
            <h3 className="text-xl font-semibold text-green-600 mb-3 text-center">Top Gainers</h3>
            {topGainers.length ? (
              <ul className="space-y-2 text-sm">
                {topGainers.map((stock, idx) => (
                  <li key={idx} className="flex justify-between">
                    <span>{stock.symbol}</span>
                    <span className="text-green-600 font-semibold">
                      {stock.percentChange.toFixed(2)}%
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-center text-gray-400 text-sm">No data</p>
            )}
          </div>

          <div className="bg-white p-4 rounded shadow border border-gray-200">
            <h3 className="text-xl font-semibold text-red-600 mb-3 text-center">Top Losers</h3>
            {topLosers.length ? (
              <ul className="space-y-2 text-sm">
                {topLosers.map((stock, idx) => (
                  <li key={idx} className="flex justify-between">
                    <span>{stock.symbol}</span>
                    <span className="text-red-600 font-semibold">
                      {stock.percentChange.toFixed(2)}%
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-center text-gray-400 text-sm">No data</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Portfolio;
