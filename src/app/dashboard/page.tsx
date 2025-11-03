'use client';

import { useState, useEffect, useCallback } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Activity, 
  AlertTriangle, 
  BarChart3, 
  PieChart, 
  Calendar,
  Newspaper,
  Briefcase,
  Bot,
  RefreshCw,
  AlertCircle
} from 'lucide-react';

// More robust interfaces with optional properties
interface PortfolioAnalytics {
  totalValue?: number;
  dayChange?: number;
  dayChangePercent?: number;
  gainLoss?: number;
  gainLossPercent?: number;
  alertCount?: number;
}

interface SentimentDistribution {
  positive?: number;
  negative?: number;
  neutral?: number;
  positiveExplanation?: string;
  negativeExplanation?: string;
  neutralExplanation?: string;
}

interface NewsAnalytics {
  totalArticles?: number;
  sentimentDistribution?: SentimentDistribution;
  trendingTopics?: string[];
  riskLevel?: string;
}

interface MarketData {
  sentiment?: number;
  volatility?: number;
  trend?: string;
  riskLevel?: string;
  sentimentLabel?: string;
  overallSentiment?: number;
  volatilityIndex?: number;
  sentimentTrend?: string;
}

interface DashboardData {
  portfolio: PortfolioAnalytics;
  market: MarketData;
  news: NewsAnalytics;
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedTimeframe, setSelectedTimeframe] = useState('24h');
  const [selectedSymbol, setSelectedSymbol] = useState('');
  const [autoRefresh, setAutoRefresh] = useState(false);

  const fetchDashboardData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('🔄 Fetching dashboard data...');
      
      // Fetch data from multiple APIs with better error handling
      const [portfolioRes, newsRes, sentimentRes] = await Promise.allSettled([
        fetch('/api/portfolio-data').then(res => {
          if (!res.ok) throw new Error(`Portfolio API failed: ${res.status}`);
          return res.json();
        }),
        fetch(`/api/get-news?timeframe=${selectedTimeframe}&limit=50${selectedSymbol ? `&symbol=${selectedSymbol}` : ''}`).then(res => {
          if (!res.ok) throw new Error(`News API failed: ${res.status}`);
          return res.json();
        }),
        fetch('/api/analyze-sentiment', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            symbol: selectedSymbol || 'AAPL',
            timeframe: selectedTimeframe 
          })
        }).then(res => {
          if (!res.ok) throw new Error(`Sentiment API failed: ${res.status}`);
          return res.json();
        })
      ]);

      // Process results with fallbacks
      const portfolio = portfolioRes.status === 'fulfilled' ? portfolioRes.value : null;
      const news = newsRes.status === 'fulfilled' ? newsRes.value : null;
      const sentiment = sentimentRes.status === 'fulfilled' ? sentimentRes.value : null;

      console.log('📊 API Results:', { portfolio, news, sentiment });

      // Create robust data structure with fallbacks
      const dashboardData: DashboardData = {
        portfolio: {
          totalValue: portfolio?.analytics?.totalValue || portfolio?.totalValue || 0,
          dayChange: portfolio?.analytics?.dayChange || portfolio?.totalChange || 0,
          dayChangePercent: portfolio?.analytics?.dayChangePercent || portfolio?.totalChangePercent || 0,
          gainLoss: portfolio?.analytics?.gainLoss || 0,
          gainLossPercent: portfolio?.analytics?.gainLossPercent || 0,
          alertCount: portfolio?.analytics?.alertCount || 0,
        },
        market: {
          sentiment: sentiment?.sentiment || sentiment?.overallSentiment || 0,
          volatility: sentiment?.volatilityIndex || news?.analytics?.volatility || 25,
          trend: sentiment?.sentimentTrend || sentiment?.sentimentLabel || 'neutral',
          riskLevel: news?.analytics?.riskLevel || portfolio?.riskLevel || 'medium',
          sentimentLabel: sentiment?.sentimentLabel || 'Neutral',
          overallSentiment: sentiment?.overallSentiment || sentiment?.sentiment || 0,
        },
        news: {
          totalArticles: news?.analytics?.totalArticles || news?.articles?.length || 0,
          sentimentDistribution: {
            positive: news?.analytics?.sentimentDistribution?.positive || 0,
            negative: news?.analytics?.sentimentDistribution?.negative || 0,
            neutral: news?.analytics?.sentimentDistribution?.neutral || 0,
            positiveExplanation: news?.analytics?.sentimentExplanations?.positive || null,
            negativeExplanation: news?.analytics?.sentimentExplanations?.negative || null,
            neutralExplanation: news?.analytics?.sentimentExplanations?.neutral || null,
          },
          trendingTopics: news?.analytics?.trendingTopics || news?.trendingTopics || [],
          riskLevel: news?.analytics?.riskLevel || 'medium',
        }
      };

      setData(dashboardData);
      console.log('✅ Dashboard data set successfully');
    } catch (error) {
      console.error('❌ Failed to fetch dashboard data:', error);
      setError(error instanceof Error ? error.message : 'Unknown error occurred');
      
      // Set fallback data to prevent crashes
      setData({
        portfolio: {
          totalValue: 0,
          dayChange: 0,
          dayChangePercent: 0,
          gainLoss: 0,
          gainLossPercent: 0,
          alertCount: 0,
        },
        market: {
          sentiment: 0,
          volatility: 25,
          trend: 'neutral',
          riskLevel: 'medium',
          sentimentLabel: 'Neutral',
          overallSentiment: 0,
        },
        news: {
          totalArticles: 0,
          sentimentDistribution: { positive: 30, negative: 20, neutral: 50 },
          trendingTopics: [],
          riskLevel: 'medium',
        }
      });
    } finally {
      setLoading(false);
    }
  }, [selectedTimeframe, selectedSymbol]);

  useEffect(() => {
    fetchDashboardData();
    
    if (autoRefresh) {
      const interval = setInterval(fetchDashboardData, 30000); // 30 seconds
      return () => clearInterval(interval);
    }
  }, [fetchDashboardData, autoRefresh]);

  // Safe utility functions with fallbacks
  const formatCurrency = (value: number | undefined) => {
    const safeValue = value || 0;
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(safeValue);
  };

  const formatPercent = (value: number | undefined) => {
    const safeValue = value || 0;
    return `${safeValue >= 0 ? '+' : ''}${safeValue.toFixed(2)}%`;
  };

  const getSentimentColor = (sentiment: number | undefined) => {
    const safeSentiment = sentiment || 0;
    if (safeSentiment > 0.3) return 'text-green-600 bg-green-50';
    if (safeSentiment < -0.3) return 'text-red-600 bg-red-50';
    return 'text-yellow-600 bg-yellow-50';
  };

  const getSentimentLabel = (sentiment: number | undefined) => {
    const safeSentiment = sentiment || 0;
    if (safeSentiment > 0.5) return 'Very Positive';
    if (safeSentiment > 0.2) return 'Positive';
    if (safeSentiment > -0.2) return 'Neutral';
    if (safeSentiment > -0.5) return 'Negative';
    return 'Very Negative';
  };

  const getVolatilityColor = (volatility: number | undefined) => {
    const safeVolatility = volatility || 0;
    if (safeVolatility > 30) return 'bg-red-100';
    if (safeVolatility > 20) return 'bg-yellow-100';
    return 'bg-green-100';
  };

  const getVolatilityTextColor = (volatility: number | undefined) => {
    const safeVolatility = volatility || 0;
    if (safeVolatility > 30) return 'text-red-600';
    if (safeVolatility > 20) return 'text-yellow-600';
    return 'text-green-600';
  };

  if (loading && !data) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-4 text-blue-600" />
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto p-6">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Dashboard Error</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={fetchDashboardData}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            <RefreshCw className="w-4 h-4 inline mr-2" />
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">AI Stock Sentiment Dashboard</h1>
              <p className="text-gray-600">Real-time market sentiment and portfolio analytics</p>
            </div>
            
            <div className="flex items-center space-x-4">
              {/* Symbol Filter */}
              <input
                type="text"
                placeholder="Filter by symbol..."
                value={selectedSymbol}
                onChange={(e) => setSelectedSymbol(e.target.value.toUpperCase())}
                className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
              
              {/* Timeframe Selector */}
              <select
                value={selectedTimeframe}
                onChange={(e) => setSelectedTimeframe(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="1h">1 Hour</option>
                <option value="6h">6 Hours</option>
                <option value="12h">12 Hours</option>
                <option value="24h">24 Hours</option>
                <option value="48h">48 Hours</option>
                <option value="7d">7 Days</option>
              </select>
              
              {/* Auto Refresh Toggle */}
              <button
                onClick={() => setAutoRefresh(!autoRefresh)}
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  autoRefresh 
                    ? 'bg-green-100 text-green-700 border border-green-200' 
                    : 'bg-gray-100 text-gray-600 border border-gray-200'
                }`}
              >
                <RefreshCw className={`w-4 h-4 inline mr-1 ${autoRefresh ? 'animate-spin' : ''}`} />
                Auto Refresh
              </button>
              
              {/* Manual Refresh */}
              <button
                onClick={fetchDashboardData}
                disabled={loading}
                className="px-3 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
              >
                <RefreshCw className={`w-4 h-4 inline mr-1 ${loading ? 'animate-spin' : ''}`} />
                Refresh
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && (
          <div className="mb-6 bg-yellow-50 border border-yellow-200 rounded-md p-4">
            <div className="flex">
              <AlertCircle className="h-5 w-5 text-yellow-400" />
              <div className="ml-3">
                <h3 className="text-sm font-medium text-yellow-800">
                  Warning: Some data may be incomplete
                </h3>
                <div className="mt-2 text-sm text-yellow-700">
                  <p>{error}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {data && (
          <>
            {/* Key Metrics Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {/* Portfolio Value */}
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Portfolio Value</p>
                    <p className="text-2xl font-bold text-gray-900">{formatCurrency(data.portfolio.totalValue)}</p>
                    <div className={`flex items-center text-sm ${(data.portfolio.dayChangePercent || 0) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {(data.portfolio.dayChangePercent || 0) >= 0 ? <TrendingUp className="w-4 h-4 mr-1" /> : <TrendingDown className="w-4 h-4 mr-1" />}
                      {formatPercent(data.portfolio.dayChangePercent)}
                    </div>
                  </div>
                  <div className={`p-3 rounded-full ${(data.portfolio.dayChangePercent || 0) >= 0 ? 'bg-green-100' : 'bg-red-100'}`}>
                    <DollarSign className={`w-6 h-6 ${(data.portfolio.dayChangePercent || 0) >= 0 ? 'text-green-600' : 'text-red-600'}`} />
                  </div>
                </div>
              </div>

              {/* Market Sentiment */}
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Market Sentiment</p>
                    <p className="text-2xl font-bold text-gray-900">{getSentimentLabel(data.market.sentiment)}</p>
                    <p className="text-sm text-gray-500">{((data.market.sentiment || 0) * 100).toFixed(0)} score</p>
                  </div>
                  <div className={`p-3 rounded-full ${getSentimentColor(data.market.sentiment)}`}>
                    <Activity className="w-6 h-6" />
                  </div>
                </div>
              </div>

              {/* Volatility */}
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Volatility Index</p>
                    <p className="text-2xl font-bold text-gray-900">{(data.market.volatility || 0).toFixed(1)}%</p>
                    <p className="text-sm text-gray-500">{data.market.riskLevel || 'medium'} risk</p>
                  </div>
                  <div className={`p-3 rounded-full ${getVolatilityColor(data.market.volatility)}`}>
                    <BarChart3 className={`w-6 h-6 ${getVolatilityTextColor(data.market.volatility)}`} />
                  </div>
                </div>
              </div>

              {/* Alerts */}
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Active Alerts</p>
                    <p className="text-2xl font-bold text-gray-900">{data.portfolio.alertCount || 0}</p>
                    <p className="text-sm text-gray-500">Risk notifications</p>
                  </div>
                  <div className={`p-3 rounded-full ${(data.portfolio.alertCount || 0) > 0 ? 'bg-red-100' : 'bg-green-100'}`}>
                    <AlertTriangle className={`w-6 h-6 ${(data.portfolio.alertCount || 0) > 0 ? 'text-red-600' : 'text-green-600'}`} />
                  </div>
                </div>
              </div>
            </div>

            {/* Charts and Analytics Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
              {/* Sentiment Distribution */}
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <PieChart className="w-5 h-5 mr-2" />
                  Sentiment Distribution
                </h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between group relative">
                    <span className="text-sm font-medium text-green-600">Positive</span>
                    <span className="text-sm text-gray-900">{data.news.sentimentDistribution?.positive || 0}%</span>
                    {/* Enhanced tooltip for positive sentiment */}
                    <div className="absolute left-0 bottom-full mb-2 w-96 max-h-80 overflow-y-auto p-4 bg-gray-900 text-white text-xs rounded-lg shadow-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-50 pointer-events-none border border-gray-700">
                      <div className="whitespace-pre-line font-mono leading-relaxed">
                        {data.news.sentimentDistribution?.positiveExplanation || 
                         "Positive market sentiment based on recent news analysis, earnings reports, and market indicators showing bullish trends."}
                      </div>
                    </div>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-green-500 h-2 rounded-full" 
                      style={{ 
                        width: `${data.news.sentimentDistribution?.positive || 0}%` 
                      }}
                    ></div>
                  </div>
                  
                  <div className="flex items-center justify-between group relative">
                    <span className="text-sm font-medium text-yellow-600">Neutral</span>
                    <span className="text-sm text-gray-900">{data.news.sentimentDistribution?.neutral || 0}%</span>
                    {/* Enhanced tooltip for neutral sentiment */}
                    <div className="absolute left-0 bottom-full mb-2 w-96 max-h-80 overflow-y-auto p-4 bg-gray-900 text-white text-xs rounded-lg shadow-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-50 pointer-events-none border border-gray-700">
                      <div className="whitespace-pre-line font-mono leading-relaxed">
                        {data.news.sentimentDistribution?.neutralExplanation || 
                         "Neutral market sentiment indicating balanced market conditions with mixed signals from news and technical indicators."}
                      </div>
                    </div>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-yellow-500 h-2 rounded-full" 
                      style={{ 
                        width: `${data.news.sentimentDistribution?.neutral || 0}%` 
                      }}
                    ></div>
                  </div>
                  
                  <div className="flex items-center justify-between group relative">
                    <span className="text-sm font-medium text-red-600">Negative</span>
                    <span className="text-sm text-gray-900">{data.news.sentimentDistribution?.negative || 0}%</span>
                    {/* Enhanced tooltip for negative sentiment */}
                    <div className="absolute left-0 bottom-full mb-2 w-96 max-h-80 overflow-y-auto p-4 bg-gray-900 text-white text-xs rounded-lg shadow-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-50 pointer-events-none border border-gray-700">
                      <div className="whitespace-pre-line font-mono leading-relaxed">
                        {data.news.sentimentDistribution?.negativeExplanation || 
                         "Negative market sentiment driven by concerning news, poor earnings results, or bearish market indicators."}
                      </div>
                    </div>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-red-500 h-2 rounded-full" 
                      style={{ 
                        width: `${data.news.sentimentDistribution?.negative || 0}%` 
                      }}
                    ></div>
                  </div>
                </div>
              </div>

              {/* Trending Topics */}
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <Newspaper className="w-5 h-5 mr-2" />
                  Trending Topics
                </h3>
                <div className="space-y-2">
                  {(data.news.trendingTopics || []).slice(0, 6).map((topic, index) => (
                    <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                      <span className="text-sm font-medium text-gray-700">{topic}</span>
                      <span className="text-xs text-gray-500">#{index + 1}</span>
                    </div>
                  ))}
                  {(!data.news.trendingTopics || data.news.trendingTopics.length === 0) && (
                    <div className="text-center py-4 text-gray-500">
                      <Newspaper className="w-8 h-8 mx-auto mb-2 opacity-50" />
                      <p className="text-sm">No trending topics available</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <a
                href="/portfolio"
                className="bg-blue-600 text-white rounded-lg p-6 hover:bg-blue-700 transition-colors text-center"
              >
                <Briefcase className="w-8 h-8 mx-auto mb-2" />
                <h3 className="text-lg font-semibold mb-1">Portfolio Management</h3>
                <p className="text-sm opacity-90">Manage your stocks and track performance</p>
              </a>

              <a
                href="/newsletter"
                className="bg-green-600 text-white rounded-lg p-6 hover:bg-green-700 transition-colors text-center"
              >
                <Calendar className="w-8 h-8 mx-auto mb-2" />
                <h3 className="text-lg font-semibold mb-1">AI Newsletter</h3>
                <p className="text-sm opacity-90">Get personalized market insights</p>
              </a>

              <button
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="bg-purple-600 text-white rounded-lg p-6 hover:bg-purple-700 transition-colors text-center w-full"
              >
                <Bot className="w-8 h-8 mx-auto mb-2" />
                <h3 className="text-lg font-semibold mb-1">AI Analysis</h3>
                <p className="text-sm opacity-90">View sentiment data above</p>
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
