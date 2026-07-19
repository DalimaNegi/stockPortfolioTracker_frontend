import React, { useEffect, useState } from "react";
import Navbar from "./Navbar";
import InfoCard from "./InfoCard";
import serverApi from "./utils/ApiHandler";

const Dashboard = () => {
  const [watchlist, setWatchlist] = useState([]);
  const [watchlistLoading, setWatchlistLoading] = useState(true);
  const [portfolio, setPortfolio] = useState([]);
  const [portfolioLoading, setPortfolioLoading] = useState(true);

  useEffect(() => {
    const fetchWatchlist = async () => {
      try {
        const res = await serverApi.get("/user/watchlist");
        setWatchlist(res.data?.stocks || []);
      } catch (err) {
        // 404 simply means the user hasn't added anything yet — render empty.
        if (err.response?.status !== 404) {
          console.error("Failed to fetch watchlist:", err.response?.data || err.message);
        }
        setWatchlist([]);
      } finally {
        setWatchlistLoading(false);
      }
    };
    const fetchPortfolio = async () => {
      try {
        const res = await serverApi.get("/user/stocks");
        setPortfolio(res.data?.stocks || []);
      } catch (err) {
        if (err.response?.status !== 404) {
          console.error("Failed to fetch portfolio:", err.response?.data || err.message);
        }
        setPortfolio([]);
      } finally {
        setPortfolioLoading(false);
      }
    };
    fetchWatchlist();
    fetchPortfolio();
  }, []);

  const totalInvested = portfolio.reduce((sum, s) => sum + (s.costBasis ?? 0), 0);
  const totalCurrentValue = portfolio.reduce(
    (sum, s) => sum + (s.currentValue ?? s.costBasis ?? 0),
    0
  );
  const totalPnl = totalCurrentValue - totalInvested;
  const totalPnlPercent = totalInvested !== 0 ? (totalPnl / totalInvested) * 100 : 0;

  return (
    <div className="bg-slate-100">
      <Navbar />

      <InfoCard />

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6 px-4">
        {/* Profit / Loss Section */}
        <div className="lg:col-span-2 bg-white rounded shadow p-5">
          <h2 className="text-lg font-semibold mb-4">Portfolio Profit / Loss</h2>

          {portfolioLoading ? (
            <p className="text-sm text-gray-400 py-4">Loading portfolio...</p>
          ) : portfolio.length === 0 ? (
            <p className="text-sm text-gray-400 py-4">
              No holdings yet. Add stocks from the Market page to start tracking P&amp;L.
            </p>
          ) : (
            <>
              {/* Summary */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                <div className="bg-slate-50 border border-slate-200 rounded p-3">
                  <p className="text-xs text-gray-500">Invested</p>
                  <p className="text-lg font-semibold text-gray-800">
                    ${totalInvested.toFixed(2)}
                  </p>
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded p-3">
                  <p className="text-xs text-gray-500">Current Value</p>
                  <p className="text-lg font-semibold text-gray-800">
                    ${totalCurrentValue.toFixed(2)}
                  </p>
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded p-3">
                  <p className="text-xs text-gray-500">Total P&amp;L</p>
                  <p
                    className={`text-lg font-semibold ${
                      totalPnl >= 0 ? "text-green-600" : "text-red-500"
                    }`}
                  >
                    {totalPnl >= 0 ? "+" : ""}
                    ${totalPnl.toFixed(2)} ({totalPnl >= 0 ? "+" : ""}
                    {totalPnlPercent.toFixed(2)}%)
                  </p>
                </div>
              </div>

              {/* Per-holding breakdown */}
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-gray-500 border-b">
                    <tr>
                      <th className="py-2">Symbol</th>
                      <th className="py-2">Qty</th>
                      <th className="py-2">Buy Price</th>
                      <th className="py-2">Current Price</th>
                      <th className="py-2">P&amp;L</th>
                    </tr>
                  </thead>
                  <tbody>
                    {portfolio.map((stock, idx) => {
                      const isUp = (stock.pnl ?? 0) >= 0;
                      return (
                        <tr key={idx} className="border-b hover:bg-gray-50">
                          <td className="py-2 font-medium text-cyan-600">
                            {stock.symbol}
                          </td>
                          <td className="py-2">{stock.quantity}</td>
                          <td className="py-2">${stock.buyPrice?.toFixed(2)}</td>
                          <td className="py-2">
                            {typeof stock.price === "number"
                              ? `$${stock.price.toFixed(2)}`
                              : "N/A"}
                          </td>
                          <td
                            className={`py-2 font-medium ${
                              stock.pnl === null
                                ? "text-gray-400"
                                : isUp
                                ? "text-green-600"
                                : "text-red-500"
                            }`}
                          >
                            {stock.pnl === null
                              ? "N/A"
                              : `${isUp ? "+" : ""}$${stock.pnl.toFixed(2)} (${
                                  isUp ? "+" : ""
                                }${stock.pnlPercent.toFixed(2)}%)`}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>

        {/* Watchlist Section */}
        <div className="bg-white rounded- shadow p-5">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold">
              My Watchlist{" "}
              <span className="text-xs text-gray-500 ml-2 bg-gray-100 px-2 py-0.5 rounded-full">
                {watchlist.length}
              </span>
            </h2>
          </div>

          {watchlistLoading ? (
            <p className="text-sm text-gray-400 py-4">Loading watchlist...</p>
          ) : watchlist.length === 0 ? (
            <p className="text-sm text-gray-400 py-4">
              No stocks in your watchlist yet. Add some from the Market page.
            </p>
          ) : (
            <ul className="space-y-4 text-sm">
              {watchlist.map((stock, idx) => {
                const change =
                  typeof stock.change === "number"
                    ? stock.change
                    : typeof stock.price === "number" && typeof stock.open === "number"
                    ? stock.price - stock.open
                    : null;
                const percent =
                  typeof stock.open === "number" &&
                  stock.open !== 0 &&
                  typeof stock.price === "number"
                    ? ((stock.price - stock.open) / stock.open) * 100
                    : null;
                const isUp = (change ?? 0) >= 0;
                return (
                  <li key={idx} className="flex justify-between items-center">
                    <div>
                      <p className="font-medium text-gray-800">
                        {stock.name || stock.symbol}
                      </p>
                      <p className="text-xs text-gray-400">
                        {stock.exchange || stock.symbol}
                      </p>
                    </div>
                    <div className="text-right">
                      <p
                        className={`font-semibold ${
                          isUp ? "text-green-600" : "text-red-500"
                        }`}
                      >
                        {typeof stock.price === "number"
                          ? `$${stock.price.toFixed(2)}`
                          : "N/A"}
                      </p>
                      {change !== null && percent !== null && (
                        <p
                          className={`text-xs ${
                            isUp ? "text-green-500" : "text-red-400"
                          }`}
                        >
                          {isUp ? "+" : ""}
                          {change.toFixed(2)} ({percent.toFixed(2)}%)
                        </p>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      {/* Top Gainers & Top Losers */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6 px-4 pb-8">
        {/* Top Gainers */}
        <div className="bg-white rounded shadow p-5">
          <h2 className="text-lg font-semibold mb-4">Top Gainers</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-gray-500 border-b">
                <tr>
                  <th className="py-2">Company</th>
                  <th className="py-2">Price</th>
                  <th className="py-2">Change</th>
                  <th className="py-2">% Change</th>
                </tr>
              </thead>
              <tbody>
                {[
                  {
                    name: "RELIANCE",
                    price: 2450.25,
                    change: 90.45,
                    percent: 3.83,
                  },
                  { name: "TCS", price: 3570.1, change: 112.75, percent: 3.26 },
                  { name: "INFY", price: 1510.8, change: 42.15, percent: 2.87 },
                ].map((stock, i) => (
                  <tr
                    key={i}
                    className="border-gray-500 border-b hover:bg-gray-50"
                  >
                    <td className="py-2">{stock.name}</td>
                    <td className="py-2">₹{stock.price}</td>
                    <td className="py-2 text-green-600 font-medium">
                      +{stock.change}
                    </td>
                    <td className="py-2 text-green-600">+{stock.percent}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Top Losers */}
        <div className="bg-white rounded shadow p-5">
          <h2 className="text-lg font-semibold mb-4">Top Losers</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-gray-500 border-b">
                <tr>
                  <th className="py-2">Company</th>
                  <th className="py-2">Price</th>
                  <th className="py-2">Change</th>
                  <th className="py-2">% Change</th>
                </tr>
              </thead>
              <tbody>
                {[
                  {
                    name: "ZOMATO",
                    price: 130.25,
                    change: -7.3,
                    percent: -5.3,
                  },
                  {
                    name: "PAYTM",
                    price: 620.8,
                    change: -25.5,
                    percent: -3.94,
                  },
                  {
                    name: "YESBANK",
                    price: 18.45,
                    change: -0.65,
                    percent: -3.4,
                  },
                ].map((stock, i) => (
                  <tr
                    key={i}
                    className="border-gray-500 border-b hover:bg-gray-50"
                  >
                    <td className="py-2">{stock.name}</td>
                    <td className="py-2">₹{stock.price}</td>
                    <td className="py-2 text-red-500 font-medium">
                      {stock.change}
                    </td>
                    <td className="py-2 text-red-500">{stock.percent}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
