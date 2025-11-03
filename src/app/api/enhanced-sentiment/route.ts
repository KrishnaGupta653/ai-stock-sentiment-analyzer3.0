// src/app/api/enhanced-sentiment/route.ts
import { NextRequest, NextResponse } from "next/server";
import { EnhancedSentimentService } from "@/lib/services/sentimentService";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { symbol, timeframe = "24h" } = body;

    if (!symbol) {
      return NextResponse.json(
        { error: "Symbol parameter is required" },
        { status: 400 }
      );
    }

    console.log(`🚀 Enhanced sentiment analysis request for ${symbol}`);

    // Use the enhanced sentiment service
    const sentimentResult =
      await EnhancedSentimentService.analyzeStockSentimentWithPrediction(
        symbol
      );

    return NextResponse.json({
      symbol: sentimentResult.symbol,
      sentiment: sentimentResult.sentiment,
      sentimentLabel: sentimentResult.sentimentLabel,
      confidence: sentimentResult.confidence,
      explanation: sentimentResult.explanation,
      keyFactors: sentimentResult.keyFactors,
      lastUpdated: sentimentResult.lastUpdated,

      // Predictive analysis
      predictiveSignals: sentimentResult.predictiveSignals,
      predictedPrices: sentimentResult.predictedPrices,
      recommendedAction: sentimentResult.recommendedAction,

      // Risk analysis
      riskAnalysis: sentimentResult.riskAnalysis,
      riskScore: sentimentResult.riskScore,

      // Market data
      currentPrice: sentimentResult.currentPrice,
      marketSentiment: sentimentResult.marketSentiment,

      // Legacy compatibility
      overallSentiment: sentimentResult.sentiment,
      sentimentTrend: sentimentResult.sentimentLabel,

      timeframe,
      source: "enhanced-analysis",
    });
  } catch (error) {
    console.error("❌ Error in enhanced sentiment analysis:", error);
    return NextResponse.json(
      { error: "Failed to analyze sentiment" },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const symbol = searchParams.get("symbol");
    const timeframe = searchParams.get("timeframe") || "24h";

    if (!symbol) {
      return NextResponse.json(
        { error: "Symbol parameter is required" },
        { status: 400 }
      );
    }

    console.log(`🚀 Enhanced sentiment analysis GET request for ${symbol}`);

    const sentimentResult =
      await EnhancedSentimentService.analyzeStockSentimentWithPrediction(
        symbol
      );

    return NextResponse.json({
      symbol: sentimentResult.symbol,
      sentiment: sentimentResult.sentiment,
      sentimentLabel: sentimentResult.sentimentLabel,
      confidence: sentimentResult.confidence,
      explanation: sentimentResult.explanation,
      keyFactors: sentimentResult.keyFactors,
      lastUpdated: sentimentResult.lastUpdated,
      predictiveSignals: sentimentResult.predictiveSignals,
      predictedPrices: sentimentResult.predictedPrices,
      recommendedAction: sentimentResult.recommendedAction,
      riskAnalysis: sentimentResult.riskAnalysis,
      riskScore: sentimentResult.riskScore,
      currentPrice: sentimentResult.currentPrice,
      marketSentiment: sentimentResult.marketSentiment,
      overallSentiment: sentimentResult.sentiment,
      sentimentTrend: sentimentResult.sentimentLabel,
      timeframe,
      source: "enhanced-analysis",
    });
  } catch (error) {
    console.error("❌ Error in enhanced sentiment analysis:", error);
    return NextResponse.json(
      { error: "Failed to analyze sentiment" },
      { status: 500 }
    );
  }
}
