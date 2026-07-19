import React, { useState, useCallback, useMemo } from 'react';
import {
  AreaChart, Area, XAxis, YAxis, Tooltip,
  CartesianGrid, ResponsiveContainer
} from 'recharts';
import Navbar from './Navbar';
import InfoCard from './InfoCard';
import serverApi from './utils/ApiHandler';

const Market = () => {
  const [symbol, setSymbol] = useState('');
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [chartLoading, setChartLoading] = useState(false);
  const [stockInfo, setStockInfo] = useState(null);
  const [showDetails, setShowDetails] = useState(false);
  const [error, setError] = useState(null);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [addingToPortfolio, setAddingToPortfolio] = useState(false);
  const [portfolioSuccess, setPortfolioSuccess] = useState(false);
  const [quantity, setQuantity] = useState('1');
  const [buyPrice, setBuyPrice] = useState('');
  const [addingToWatchlist, setAddingToWatchlist] = useState(false);
  const [watchlistSuccess, setWatchlistSuccess] = useState(false);

  const addToPortfolio = useCallback(async (symbol, qty, price) => {
    setAddingToPortfolio(true);
    try {
      await serverApi.post("/user/stocks", { stock: symbol, quantity: qty, buyPrice: price });
      setPortfolioSuccess(true);
      setShowConfirmation(false);
      // Clear success message after 3 seconds
      setTimeout(() => setPortfolioSuccess(false), 3000);
    } catch (err) {
      console.error('Failed to add to portfolio:', err);
      setError('Failed to add to portfolio. Please try again.');
      setShowConfirmation(false);
    } finally {
      setAddingToPortfolio(false);
    }
  }, []);

  const handleAddToPortfolio = useCallback(() => {
    if (!stockInfo) return;
    setQuantity('1');
    setBuyPrice(stockInfo.price ? stockInfo.price.toFixed(2) : '');
    setShowConfirmation(true);
  }, [stockInfo]);

  const handleConfirmAdd = useCallback(() => {
    const qty = Number(quantity);
    const price = Number(buyPrice);
    if (!Number.isFinite(qty) || qty <= 0 || !Number.isFinite(price) || price <= 0) {
      setError('Please enter a valid quantity and buy price');
      return;
    }
    addToPortfolio(symbol, qty, price);
  }, [addToPortfolio, symbol, quantity, buyPrice]);

  const handleCancelAdd = useCallback(() => {
    setShowConfirmation(false);
  }, []);

  const addToWatchlist = useCallback(async () => {
    if (!stockInfo) return;
    setAddingToWatchlist(true);
    setError(null);
    try {
      await serverApi.post("/user/watchlist", { stock: stockInfo.symbol });
      setWatchlistSuccess(true);
      // Clear success message after 3 seconds
      setTimeout(() => setWatchlistSuccess(false), 3000);
    } catch (err) {
      console.error('Failed to add to watchlist:', err);
      setError('Failed to add to watchlist. Please try again.');
    } finally {
      setAddingToWatchlist(false);
    }
  }, [stockInfo]);

  const processChartData = useCallback((quotes) => {
    if (!quotes || !Array.isArray(quotes)) {
      throw new Error('Invalid chart data received');
    }

    return quotes.map(item => ({
      date: new Date(item.date).toISOString().split('T')[0],
      close: item.close
    }));
  }, []);

  const fetchStockData = useCallback(async () => {
    if (!symbol.trim()) {
      setError('Please enter a stock symbol');
      return;
    }

    setLoading(true);
    setChartLoading(true);
    setError(null);

    try {
      // Fetch all data concurrently for better performance
      const [chartRes, backendMetrics] = await Promise.allSettled([
        serverApi.post("/market/chart", { symbol }),
        serverApi.get(`/market/info/${symbol}`).catch(() => ({ data: {} }))
      ]);

      // Process chart data
      if (chartRes.status === 'fulfilled') {
        const quotes = chartRes.value.data.chart.quotes;
        const meta = chartRes.value.data.chart.meta;

        const processedData = processChartData(quotes);
        setChartData(processedData);
        setChartLoading(false);

        // Calculate percent change
        const percentChange = meta.regularMarketPrice && meta.chartPreviousClose
          ? ((meta.regularMarketPrice - meta.chartPreviousClose) / meta.chartPreviousClose) * 100
          : 0;

        // Get backend metrics
        const metrics = backendMetrics.status === 'fulfilled' ? backendMetrics.value.data : {};

        setStockInfo({
          name: meta.longName,
          symbol: meta.symbol,
          price: meta.regularMarketPrice,
          open: quotes.at(-1)?.open,
          close: quotes.at(-1)?.close,
          dayHigh: meta.regularMarketDayHigh,
          dayLow: meta.regularMarketDayLow,
          volume: meta.regularMarketVolume,
          weekHigh: meta.fiftyTwoWeekHigh,
          weekLow: meta.fiftyTwoWeekLow,
          percentChange,
          ...metrics
        });
      } else {
        throw new Error('Failed to fetch chart data');
      }

    } catch (err) {
      console.error('API Error:', err);
      setError(`Failed to fetch data: ${err.message}`);
      setChartLoading(false);
    } finally {
      setLoading(false);
    }
  }, [symbol, processChartData]);

  const getMarketCap = useCallback(() => {
    if (!stockInfo) return 'N/A';
    const marketCap = parseInt(stockInfo.MarketCapitalization || stockInfo.mktCap || 0);
    return marketCap > 0 ? marketCap.toLocaleString('en-US') : 'N/A';
  }, [stockInfo]);

  const chartColor = useMemo(() => {
    return stockInfo?.percentChange >= 0 ? '#10b981' : '#ef4444';
  }, [stockInfo?.percentChange]);

  const gradientStops = useMemo(() => ({
    start: stockInfo?.percentChange >= 0 ? '#10b981' : '#ef4444',
    end: stockInfo?.percentChange >= 0 ? '#10b981' : '#ef4444',
  }), [stockInfo?.percentChange]);

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      fetchStockData();
    }
  };

  const formatCurrency = (value) => {
    if (value === null || value === undefined) return 'N/A';
    return typeof value === 'number' ? value.toFixed(2) : value;
  };

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border border-gray-300 rounded shadow">
          <p className="font-semibold">{`Date: ${label}`}</p>
          <p className="text-cyan-600">{`Price: $${payload[0].value.toFixed(2)}`}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      <div className="px-15 py-4 mt-6 pb-5 mx-4 rounded bg-slate-50 border border-slate-200">
        <h1 className="text-3xl font-bold">Global Indices</h1>
        <div><InfoCard /></div>
      </div>

      <div className="mx-2 px-2 mt-3 grid grid-cols-1 lg:grid-cols-12 gap-3">
        {/* Left Section */}
        <div className="lg:col-span-8 space-y-6 p-5 bg-slate-50 border border-slate-200 rounded">
          {/* Search */}
          <div className="flex flex-col sm:flex-row gap-4 px-4">
            <input
              type="text"
              value={symbol}
              onChange={(e) => setSymbol(e.target.value.toUpperCase())}
              onKeyPress={handleKeyPress}
              placeholder="Search eg: INFY/AAPL"
              className="bg-slate-200 font-inter font-semibold px-4 py-2 rounded w-full sm:w-64 shadow-sm focus:outline-none focus:ring-2 focus:ring-cyan-500"
            />
            <button
              onClick={fetchStockData}
              className="bg-cyan-600 text-white px-6 py-2 rounded hover:bg-cyan-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={loading}
            >
              {loading ? 'Loading...' : 'Fetch'}
            </button>
            <button
              onClick={handleAddToPortfolio}
              className={`px-4 py-2 rounded transition shadow ${
                stockInfo 
                  ? 'bg-green-500 hover:bg-green-600 text-white' 
                  : 'bg-gray-400 cursor-not-allowed text-gray-600'
              }`}
              disabled={!stockInfo || addingToPortfolio}
              title={stockInfo ? 'Add to Portfolio' : 'Select a stock first'}
            >
              {addingToPortfolio ? '⏳ Adding...' : '➕ Add to Portfolio'}
            </button>
            <button
              onClick={addToWatchlist}
              className={`px-4 py-2 rounded transition shadow ${
                stockInfo
                  ? 'bg-cyan-500 hover:bg-cyan-600 text-white'
                  : 'bg-gray-400 cursor-not-allowed text-gray-600'
              }`}
              disabled={!stockInfo || addingToWatchlist}
              title={stockInfo ? 'Add to Watchlist' : 'Select a stock first'}
            >
              {addingToWatchlist ? '⏳ Adding...' : '⭐ Add to Watchlist'}
            </button>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mx-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
              {error}
            </div>
          )}

          {/* Success Message */}
          {portfolioSuccess && (
            <div className="mx-4 p-3 bg-green-100 border border-green-400 text-green-700 rounded">
              ✅ Successfully added {stockInfo?.symbol} to your portfolio!
            </div>
          )}

          {/* Watchlist Success Message */}
          {watchlistSuccess && (
            <div className="mx-4 p-3 bg-cyan-100 border border-cyan-400 text-cyan-700 rounded">
              ⭐ Successfully added {stockInfo?.symbol} to your watchlist!
            </div>
          )}

          {/* Confirmation Modal */}
          {showConfirmation && (
            <div className="fixed inset-0 flex items-center justify-center z-50">
              <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4 shadow-2xl border-2 border-gray-200">
                <h3 className="text-lg font-semibold mb-4">Add to Portfolio</h3>
                <p className="text-gray-600 mb-4">
                  Add <strong>{stockInfo?.symbol}</strong> ({stockInfo?.name}) to your portfolio:
                </p>
                <div className="space-y-3 mb-4">
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">Quantity</label>
                    <input
                      type="number"
                      min="1"
                      step="1"
                      value={quantity}
                      onChange={(e) => setQuantity(e.target.value)}
                      className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">Buy Price ($)</label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={buyPrice}
                      onChange={(e) => setBuyPrice(e.target.value)}
                      className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                    />
                  </div>
                </div>
                <div className="flex justify-end space-x-3">
                  <button
                    onClick={handleCancelAdd}
                    className="px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400 transition"
                    disabled={addingToPortfolio}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleConfirmAdd}
                    className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 transition disabled:opacity-50"
                    disabled={addingToPortfolio}
                  >
                    {addingToPortfolio ? 'Adding...' : 'Add to Portfolio'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Chart */}
          {chartLoading ? (
            <div className="px-4 flex justify-center items-center h-96">
              <div className="text-gray-500">Loading chart data...</div>
            </div>
          ) : chartData.length > 0 ? (
            <div className="px-4">
              <h2 className="text-xl font-semibold mb-4">Price Chart</h2>
              <ResponsiveContainer width="100%" height={400}>
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorClose" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={gradientStops.start} stopOpacity={0.4} />
                      <stop offset="100%" stopColor={gradientStops.end} stopOpacity={0.05} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} domain={['dataMin', 'dataMax']} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="close"
                    stroke={chartColor}
                    fill="url(#colorClose)"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : null}

          {/* Stock Info & Details */}
          {stockInfo && (
            <div className="px-4">
              <button
                onClick={() => setShowDetails(!showDetails)}
                className="text-xl font-semibold hover:cursor-pointer focus:outline-none hover:text-cyan-600 transition"
              >
                {showDetails ? 'Details ▲' : 'Details ▼'}
              </button>

              {showDetails && (
                <div className="mt-4 p-6 border border-[#E5DEDE] rounded bg-white shadow-md transition-all duration-300">
                  <h2 className="text-2xl font-bold font-inter">
                    {stockInfo.name || stockInfo.companyName} [{stockInfo.Symbol || stockInfo.symbol}]
                  </h2>
                  {stockInfo.Description && (
                    <p className="text-sm text-gray-700 mt-2">
                      {stockInfo.Description}
                    </p>
                  )}
                  <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <h3 className="font-semibold text-gray-800 mb-2">Company Info</h3>
                      <ul className="text-sm text-gray-700 space-y-1">
                        <li><strong>Sector:</strong> {stockInfo.Sector || stockInfo.sector || 'N/A'}</li>
                        <li><strong>Industry:</strong> {stockInfo.Industry || stockInfo.industry || 'N/A'}</li>
                        <li><strong>Exchange:</strong> {stockInfo.Exchange || stockInfo.exchange || 'N/A'}</li>
                      </ul>
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-800 mb-2">Financial Metrics</h3>
                      <ul className="text-sm text-gray-700 space-y-1">
                        <li><strong>Market Cap:</strong> ${getMarketCap()}</li>
                        <li><strong>PE Ratio:</strong> {stockInfo.peRatio || stockInfo.pe || 'N/A'}</li>
                        <li><strong>Dividend Yield:</strong> {stockInfo.dividendYield || stockInfo.lastDiv || 'N/A'}</li>
                      </ul>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Section - Overview */}
        <div className="lg:col-span-4 space-y-4">
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg shadow">
            <h3 className="text-lg font-semibold mb-2 text-center">Overview</h3>
            <div className='bg-slate-200 h-1px mx-auto shadow'></div>

            {stockInfo ? (
              <div className="mt-5 space-y-3 text-sm font-inter">
                {[
                  ['Price', `$${formatCurrency(stockInfo.price ?? stockInfo.close)}`],
                  ['Volume', stockInfo.volume?.toLocaleString() ?? 'N/A'],
                  ['Open', `$${formatCurrency(stockInfo.open)}`],
                  ['Close', `$${formatCurrency(stockInfo.close)}`],
                  ['Day High', `$${formatCurrency(stockInfo.dayHigh)}`],
                  ['Day Low', `$${formatCurrency(stockInfo.dayLow)}`],
                  ['52W High', `$${formatCurrency(stockInfo.weekHigh)}`],
                  ['52W Low', `$${formatCurrency(stockInfo.weekLow)}`],
                  ['% Change', stockInfo.percentChange !== undefined ? (
                    <span className={`font-semibold ${stockInfo.percentChange >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {stockInfo.percentChange >= 0 ? '+' : ''}{stockInfo.percentChange.toFixed(2)}%
                    </span>
                  ) : 'N/A']
                ].map(([label, value]) => (
                  <div key={label} className="flex justify-between items-center py-1 border-b border-gray-200 last:border-b-0">
                    <span className="text-gray-600">{label}:</span>
                    <span className="font-semibold text-right">{value}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-5 text-sm text-gray-500 text-center py-8">
                Enter a symbol to view data
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Market;