import Link from 'next/link';
import { 
  TrendingUp, 
  BarChart, 
  Newspaper,
  Briefcase,
  Bot,
  Target,
  Zap,
  Globe,
  Shield,
  Star,
  ArrowRight
} from 'lucide-react';

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      {/* Hero Section */}
      <section className="pt-20 pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center">
          <div className="flex justify-center mb-8">
            <div className="bg-blue-100 p-3 rounded-full">
              <Bot className="w-12 h-12 text-blue-600" />
            </div>
          </div>
          
          <h1 className="text-5xl sm:text-6xl font-bold text-gray-900 mb-6">
            AI-Powered{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">
              Stock Sentiment
            </span>{' '}
            Analyzer
          </h1>
          
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto leading-relaxed">
            Harness the power of artificial intelligence to analyze market sentiment across multiple news sources, 
            social media platforms, and financial data feeds. Make informed investment decisions with real-time insights.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <Link href="/dashboard" className="bg-blue-600 text-white px-8 py-4 rounded-lg font-semibold hover:bg-blue-700 transition-colors flex items-center justify-center">
              <TrendingUp className="w-5 h-5 mr-2" />
              Start Analyzing
            </Link>
            <Link href="/newsletter" className="bg-white text-gray-700 px-8 py-4 rounded-lg font-semibold border border-gray-300 hover:bg-gray-50 transition-colors flex items-center justify-center">
              <Newspaper className="w-5 h-5 mr-2" />
              View Newsletter
            </Link>
          </div>
          
          {/* Trust Indicators */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-8 max-w-4xl mx-auto">
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600">7+</div>
              <div className="text-sm text-gray-600">News Sources</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600">AI</div>
              <div className="text-sm text-gray-600">Powered Analysis</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600">Real-time</div>
              <div className="text-sm text-gray-600">Data Updates</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600">24/7</div>
              <div className="text-sm text-gray-600">Market Monitoring</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Comprehensive Market Intelligence
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Our platform aggregates data from multiple sources to provide you with the most accurate 
              and comprehensive market sentiment analysis available.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Dashboard */}
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-6 hover:shadow-lg transition-shadow">
              <div className="bg-blue-600 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
                <BarChart className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Real-time Dashboard</h3>
              <p className="text-gray-600 mb-4">
                Monitor market sentiment, news impact, and stock performance with our comprehensive dashboard featuring live charts and analytics.
              </p>
              <Link href="/dashboard" className="text-blue-600 font-medium hover:text-blue-700 flex items-center">
                Launch Dashboard <ArrowRight className="w-4 h-4 ml-1" />
              </Link>
            </div>

            {/* Portfolio */}
            <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-6 hover:shadow-lg transition-shadow">
              <div className="bg-green-600 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
                <Briefcase className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Portfolio Analytics</h3>
              <p className="text-gray-600 mb-4">
                Track your investments with advanced portfolio analytics, sentiment-based recommendations, and performance insights.
              </p>
              <Link href="/portfolio" className="text-green-600 font-medium hover:text-green-700 flex items-center">
                View Portfolio <ArrowRight className="w-4 h-4 ml-1" />
              </Link>
            </div>

            {/* Newsletter */}
            <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-6 hover:shadow-lg transition-shadow">
              <div className="bg-purple-600 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
                <Newspaper className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">AI Newsletter</h3>
              <p className="text-gray-600 mb-4">
                Receive personalized market insights, top stories, and AI-powered predictions delivered in a comprehensive newsletter format.
              </p>
              <Link href="/newsletter" className="text-purple-600 font-medium hover:text-purple-700 flex items-center">
                Read Newsletter <ArrowRight className="w-4 h-4 ml-1" />
              </Link>
            </div>

            {/* Multi-Source Analysis */}
            <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl p-6 hover:shadow-lg transition-shadow">
              <div className="bg-orange-600 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
                <Globe className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Multi-Source Data</h3>
              <p className="text-gray-600 mb-4">
                Aggregate sentiment from 7+ major news sources, social media platforms, and financial data providers for comprehensive analysis.
              </p>
              <div className="text-orange-600 font-medium">
                NewsAPI • Alpha Vantage • Finnhub • Reddit • More
              </div>
            </div>

            {/* AI-Powered Insights */}
            <div className="bg-gradient-to-br from-red-50 to-red-100 rounded-xl p-6 hover:shadow-lg transition-shadow">
              <div className="bg-red-600 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
                <Zap className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Advanced AI Analysis</h3>
              <p className="text-gray-600 mb-4">
                Leverage OpenAI&apos;s advanced models for sentiment analysis, trend prediction, and market insight generation with confidence scoring.
              </p>
              <div className="text-red-600 font-medium">
                GPT-4 • Sentiment Scoring • Trend Analysis
              </div>
            </div>

            {/* Security & Reliability */}
            <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-6 hover:shadow-lg transition-shadow">
              <div className="bg-gray-600 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Enterprise-Grade</h3>
              <p className="text-gray-600 mb-4">
                Built with production-level security, error handling, rate limiting, and data validation for reliable market analysis.
              </p>
              <div className="text-gray-600 font-medium">
                Secure • Reliable • Scalable
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Data Sources */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Trusted Data Sources
            </h2>
            <p className="text-lg text-gray-600">
              We aggregate data from the most reliable and comprehensive sources in the financial industry
            </p>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-6">
            {[
              'NewsAPI',
              'Alpha Vantage',
              'Finnhub',
              'Polygon',
              'FMP',
              'Reddit API'
            ].map((source) => (
              <div key={source} className="bg-white rounded-lg p-4 text-center shadow-sm hover:shadow-md transition-shadow">
                <div className="text-sm font-medium text-gray-700">{source}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-blue-600">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-white mb-4">
            Ready to Make Smarter Investment Decisions?
          </h2>
          <p className="text-xl text-blue-100 mb-8">
            Join thousands of investors using AI-powered sentiment analysis to stay ahead of the market.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/dashboard" className="bg-white text-blue-600 px-8 py-4 rounded-lg font-semibold hover:bg-gray-50 transition-colors flex items-center justify-center">
              <Target className="w-5 h-5 mr-2" />
              Start Free Analysis
            </Link>
            <Link href="/newsletter" className="bg-blue-700 text-white px-8 py-4 rounded-lg font-semibold hover:bg-blue-800 transition-colors flex items-center justify-center">
              <Star className="w-5 h-5 mr-2" />
              Get Newsletter
            </Link>
          </div>
          
          <p className="text-blue-200 text-sm mt-6">
            No registration required • Real-time data • AI-powered insights
          </p>
        </div>
      </section>
    </main>
  );
}
