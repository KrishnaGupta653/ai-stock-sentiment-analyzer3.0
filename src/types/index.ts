export interface Stock {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  sentiment?: number; // -1 to 1
  sentimentLabel?: string;
  volume: number;
  marketCap?: number;
  pe?: number | null;
  eps?: number | null;
  dividend?: number | null;
  dividendYield?: number | null;
  high52?: number | null;
  low52?: number | null;
  beta?: number | null;
  lastUpdated: string;
}

export interface NewsArticle {
  headline: string;
  description: string;
  url: string;
  source: string;
  publishedAt: string;
  sentiment: number;
  marketImpact: number;
  relatedSymbols: string[];
  aiSummary?: string;
  category?: string;
  imageUrl?: string;
  impact?: "low" | "medium" | "high"; // For newsletter compatibility
  // Enhanced sentiment analysis fields
  sentimentExplanation?: string;
  keyFactors?: string[];
  // Advanced AI-enhanced fields
  credibilityScore?: number;
  marketImpactScore?: number;
  socialMediaMentions?: number;
  authorReputation?: number;
  keyEntities?: string[];
  predictedPriceMovement?: number;
  viralityScore?: number;
}

export interface NewsItem extends NewsArticle {
  title: string;
  sentimentLabel?: string;
}

export interface SentimentAnalysis {
  overallSentiment: number;
  sentimentTrend: string;
  confidence: number;
  detailedAnalysis?: {
    factors: string[];
    breakdown: { positive: number; negative: number; neutral: number };
    marketFactors: Array<{ name: string; impact: number; description: string }>;
    explanation: string;
  };
  keywordAnalysis?: {
    positiveKeywords: string[];
    negativeKeywords: string[];
    neutralKeywords: string[];
  };
  keyInsights: string[];
  riskFactors: string[];
  opportunities: string[];
  volatilityIndex: number;
  confidenceScore: number;
  recommendations?: string[];
}

export interface PortfolioData {
  id: string;
  holdings: PortfolioHolding[];
  totalValue: number;
  totalChange: number;
  totalChangePercent: number;
  riskLevel: "low" | "medium" | "high";
  analytics: PortfolioAnalytics;
}

export interface PortfolioHolding {
  symbol: string;
  name: string;
  shares: number;
  currentPrice: number;
  totalValue: number;
  change: number;
  changePercent: number;
  sentiment: number;
  purchasePrice?: number;
  purchaseDate?: string;
  gainLoss?: number;
  gainLossPercent?: number;
}

export interface PortfolioAnalytics {
  totalValue: number;
  dayChange: number;
  dayChangePercent: number;
  gainLoss: number;
  gainLossPercent: number;
  alertCount: number;
  performanceMetrics: {
    bestPerformer: string;
    worstPerformer: string;
    averageSentiment: number;
    riskLevel: "low" | "medium" | "high";
  };
}

export interface NewsAnalytics {
  totalArticles: number;
  averageSentiment: number;
  sentimentDistribution: {
    positive: number;
    negative: number;
    neutral: number;
  };
  trendingTopics: string[];
  marketImpact: "low" | "medium" | "high";
  riskLevel: "low" | "medium" | "high";
}

export interface NewsletterContent {
  id: string;
  title: string;
  summary: string;
  date: string;
  sections: {
    marketOverview: {
      title: string;
      content: string;
      keyMetrics: {
        marketSentiment: number;
        volatilityIndex: number;
        trendDirection: string;
        riskLevel: "low" | "medium" | "high";
      };
    };
    topStories: {
      title: string;
      stories: NewsArticle[];
    };
    sentimentAnalysis: {
      title: string;
      overallSentiment: number;
      sentimentTrend: string;
      keyInsights: string[];
      riskFactors: string[];
      opportunities: string[];
    };
    stockHighlights: {
      title: string;
      gainers: { symbol: string; change: number; sentiment: number }[];
      losers: { symbol: string; change: number; sentiment: number }[];
      watchlist: { symbol: string; reason: string; sentiment: number }[];
    };
    socialSentiment?: {
      title: string;
      overallTrend: string;
      socialVolume: number;
      topMentions: {
        symbol: string;
        mentions: number;
        sentiment: number;
        trending: boolean;
      }[];
      keyInfluencers: { name: string; sentiment: string; followers: number }[];
      trendingTopics: string[];
      insights: string[];
    };
    stockPredictions?: {
      title: string;
      predictions: {
        symbol: string;
        currentPrice: number;
        direction: "UP" | "DOWN" | "SIDEWAYS";
        confidence: number;
        oneWeekTarget: number;
        oneMonthTarget: number;
        recommendation: "BUY" | "HOLD" | "SELL" | "WATCH";
        reasoning: string;
        detailedAnalysis?: {
          sentimentScore: number;
          sentimentLabel: string;
          keyFactors: string[];
          riskScore: number;
          predictedChanges: {
            oneWeek: number;
            oneMonth: number;
            threeMonth: number;
          };
        };
      }[];
      summary: string;
    };
    aiInsights: {
      title: string;
      marketPrediction: string;
      recommendedActions: string[];
      riskAssessment: string;
      tradingStrategy: string;
    };
    personalizedRecommendations?: {
      title: string;
      portfolioAlerts: string[];
      buyRecommendations: string[];
      sellRecommendations: string[];
      riskWarnings: string[];
    };
  };
  metadata: {
    generatedAt: string;
    aiModel: string;
    dataSource: string[];
    confidenceScore: number;
    dataPoints?: number;
    analysisDepth?: string;
    predictionHorizon?: string;
    lastUpdated?: string;
  };
}

// Enhanced types for new robust sentiment analysis
export interface MarketResearchFactors {
  asymmetricNewsImpact: number;
  volumeSentimentCorrelation: number;
  technicalMomentumConfirmation: number;
  socialSentimentVelocity: number;
  marketRegimeAdjustment: number;
}

export interface StockPrediction {
  day: number;
  direction: "up" | "down" | "neutral";
  confidence: number;
  expectedMove: number;
}

export interface EnhancedPredictiveSignals {
  nextDayPricePrediction: "up" | "down" | "neutral";
  fiveDayForecast: StockPrediction[];
  confidenceInterval: {
    low: number;
    high: number;
  };
  volatilityForecast: number;
  riskAssessment: "low" | "medium" | "high";
  keyRiskFactors: string[];
  opportunities: string[];
}

export interface ResearchBackedExplanation {
  researchBacking: string[];
  predictionReasoning: string;
  keyDrivers: MarketResearchFactors;
  academicReferences: string[];
  marketResearchFactors: MarketResearchFactors;
}

export interface EnhancedPortfolioInsights {
  overallSentiment: number;
  riskAssessment: "low" | "medium" | "high";
  sectorCorrelations: Record<string, number>;
  diversificationScore: number;
  topOpportunities: string[];
  hedgingRecommendations: string[];
}

export interface PortfolioBacktestResult {
  sharpeRatio: number;
  maxDrawdown: number;
  annualizedReturn: number;
  winRate: number;
  sentimentAlpha: number;
  volatilityAdjustedReturns: number;
  informationRatio: number;
  performanceAttribution: {
    sentimentFactor: number;
    technicalFactor: number;
    fundamentalFactor: number;
    marketFactor: number;
  };
}
