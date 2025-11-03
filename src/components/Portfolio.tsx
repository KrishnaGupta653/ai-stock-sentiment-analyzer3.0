'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  TrendingUp,
  TrendingDown,
  Plus,
  Trash2,
  RefreshCw,
  DollarSign,
  Percent,
  Activity,
  AlertTriangle
} from 'lucide-react';
import { PortfolioData } from '@/types';
import { formatCurrency, formatPercent } from '@/lib/utils';
import SentimentTooltip from './SentimentTooltip';

export default function Portfolio() {
  const [portfolio, setPortfolio] = useState<PortfolioData | null>(null);
  const [loading, setLoading] = useState(true);
  const [addingStock, setAddingStock] = useState(false);
  const [newStock, setNewStock] = useState({ symbol: '', shares: 0, purchasePrice: 0 });
  const [error, setError] = useState('');
  const [sentimentDetails, setSentimentDetails] = useState<Record<string, {
    detailedAnalysis?: {
      factors: string[];
      breakdown: { positive: number; negative: number; neutral: number };
      marketFactors: Array<{ name: string; impact: number; description: string }>;
      explanation: string;
    };
  }>>({});

  const fetchSentimentDetails = useCallback(async (symbol: string) => {
    try {
      const response = await fetch('/api/analyze-sentiment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ symbol }),
      });

      if (response.ok) {
        const data = await response.json();
        setSentimentDetails(prev => ({
          ...prev,
          [symbol]: data
        }));
      }
    } catch (error) {
      console.error(`Failed to fetch sentiment details for ${symbol}:`, error);
    }
  }, []);

  const fetchPortfolio = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/portfolio-data');
      if (!response.ok) {
        throw new Error('Failed to fetch portfolio');
      }
      const data = await response.json();
      setPortfolio(data);

      // Fetch detailed sentiment for each holding
      if (data.holdings) {
        data.holdings.forEach((holding: { symbol: string }) => {
          fetchSentimentDetails(holding.symbol);
        });
      }
    } catch (err) {
      setError('Failed to load portfolio');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [fetchSentimentDetails]);

  useEffect(() => {
    fetchPortfolio();
  }, [fetchPortfolio]);

  const addStock = async () => {
    if (!newStock.symbol || newStock.shares <= 0) {
      setError('Please enter valid stock symbol and shares');
      return;
    }

    try {
      setAddingStock(true);
      const response = await fetch('/api/portfolio-data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'add',
          symbol: newStock.symbol.toUpperCase(),
          shares: newStock.shares,
          purchasePrice: newStock.purchasePrice,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to add stock');
      }

      const updatedPortfolio = await response.json();
      setPortfolio(updatedPortfolio);
      setNewStock({ symbol: '', shares: 0, purchasePrice: 0 });
      setError('');
    } catch (err) {
      setError('Failed to add stock');
      console.error(err);
    } finally {
      setAddingStock(false);
    }
  };

  const removeStock = async (symbol: string) => {
    try {
      const response = await fetch('/api/portfolio-data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'remove',
          symbol,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to remove stock');
      }

      const updatedPortfolio = await response.json();
      setPortfolio(updatedPortfolio);
    } catch (err) {
      setError('Failed to remove stock');
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-4 text-blue-600" />
          <p className="text-gray-600">Loading portfolio...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Portfolio Management</h1>
          <p className="text-gray-600">Track your investments and monitor performance</p>
        </div>

        {/* Portfolio Summary */}
        {portfolio && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Value</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {formatCurrency(portfolio.totalValue)}
                  </p>
                </div>
                <DollarSign className="w-8 h-8 text-blue-600" />
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Today&apos;s Change</p>
                  <p className={`text-2xl font-bold ${portfolio.analytics.dayChange >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {formatCurrency(portfolio.analytics.dayChange)}
                  </p>
                  <p className={`text-sm ${portfolio.analytics.dayChangePercent >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {formatPercent(portfolio.analytics.dayChangePercent)}
                  </p>
                </div>
                {portfolio.analytics.dayChange >= 0 ? (
                  <TrendingUp className="w-8 h-8 text-green-600" />
                ) : (
                  <TrendingDown className="w-8 h-8 text-red-600" />
                )}
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Gain/Loss</p>
                  <p className={`text-2xl font-bold ${portfolio.analytics.gainLoss >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {formatCurrency(portfolio.analytics.gainLoss)}
                  </p>
                  <p className={`text-sm ${portfolio.analytics.gainLossPercent >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {formatPercent(portfolio.analytics.gainLossPercent)}
                  </p>
                </div>
                <Percent className="w-8 h-8 text-purple-600" />
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Risk Level</p>
                  <p className="text-2xl font-bold text-gray-900 capitalize">
                    {portfolio.riskLevel}
                  </p>
                  <p className="text-sm text-gray-500">
                    {portfolio.analytics.alertCount} alerts
                  </p>
                </div>
                <Activity className="w-8 h-8 text-orange-600" />
              </div>
            </div>
          </div>
        )}

        {/* Add Stock Form */}
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Add New Stock</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <input
              type="text"
              placeholder="Stock Symbol (e.g., AAPL)"
              value={newStock.symbol}
              onChange={(e) => setNewStock({ ...newStock, symbol: e.target.value })}
              className="px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
            <input
              type="number"
              placeholder="Shares"
              value={newStock.shares || ''}
              onChange={(e) => setNewStock({ ...newStock, shares: Number(e.target.value) })}
              className="px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
            <input
              type="number"
              placeholder="Purchase Price"
              value={newStock.purchasePrice || ''}
              onChange={(e) => setNewStock({ ...newStock, purchasePrice: Number(e.target.value) })}
              className="px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
            <button
              onClick={addStock}
              disabled={addingStock}
              className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center"
            >
              {addingStock ? (
                <RefreshCw className="w-4 h-4 animate-spin mr-2" />
              ) : (
                <Plus className="w-4 h-4 mr-2" />
              )}
              Add Stock
            </button>
          </div>
          {error && (
            <p className="mt-2 text-sm text-red-600">{error}</p>
          )}
        </div>

        {/* Holdings Table */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Holdings</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Symbol
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Shares
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Current Price
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Total Value
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Day Change
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Sentiment
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {portfolio?.holdings.map((holding) => {
                  return (
                    <tr key={holding.symbol} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-gray-900">{holding.symbol}</div>
                          <div className="text-sm text-gray-500">{holding.name}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {holding.shares}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {formatCurrency(holding.currentPrice)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {formatCurrency(holding.totalValue)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className={`text-sm ${holding.change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {formatCurrency(holding.change)}
                        </div>
                        <div className={`text-xs ${holding.changePercent >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {formatPercent(holding.changePercent)}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <SentimentTooltip
                          symbol={holding.symbol}
                          sentiment={holding.sentiment}
                          detailedAnalysis={sentimentDetails[holding.symbol]?.detailedAnalysis}
                        />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        <button
                          onClick={() => removeStock(holding.symbol)}
                          className="text-red-600 hover:text-red-900"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {(!portfolio?.holdings || portfolio.holdings.length === 0) && (
          <div className="text-center py-12">
            <AlertTriangle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No stocks in portfolio</h3>
            <p className="text-gray-500">Add your first stock to start tracking your portfolio performance.</p>
          </div>
        )}
      </div>
    </div>
  );
}
