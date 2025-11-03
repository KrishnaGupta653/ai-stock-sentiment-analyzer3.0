// src/app/api/analyze-sentiment/route.ts
import { NextRequest, NextResponse } from "next/server";
import { EnhancedSentimentService } from "@/lib/services/sentimentService";
import { NewsService } from "@/lib/services/news";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const text = searchParams.get("text") || "";
    const symbol = searchParams.get("symbol") || undefined;

    if (!text) {
      return NextResponse.json(
        { error: "Text parameter is required" },
        { status: 400 }
      );
    }

    const result = await EnhancedSentimentService.analyzeFinancialSentiment(
      text,
      symbol || ""
    );
    return NextResponse.json({
      sentiment: result.sentiment,
      sentimentLabel: result.sentimentLabel,
      confidence: result.confidence,
      explanation: result.explainability.reasoningNarrative,
      keyFactors: result.explainability.topPositiveFactors.concat(
        result.explainability.topNegativeFactors
      ),
      lastUpdated: result.lastUpdated,
    });
  } catch (error) {
    console.error("❌ Error analyzing sentiment:", error);
    return NextResponse.json(
      { error: "Failed to analyze sentiment" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { text, symbol, timeframe = "24h" } = body;

    let sentimentResult;

    if (text) {
      // Analyze provided text
      sentimentResult =
        await EnhancedSentimentService.analyzeFinancialSentiment(
          text,
          symbol || ""
        );
    } else if (symbol) {
      // Fetch news and analyze
      const news = await NewsService.fetchNews({
        symbol,
        sources: ["newsapi", "alphavantage"],
        limit: 20,
        timeframe,
      });

      const combinedText = news
        .map((n) => `${n.headline} ${n.description}`)
        .join(" ");

      sentimentResult =
        await EnhancedSentimentService.analyzeFinancialSentiment(
          combinedText,
          symbol
        );

      const analytics = NewsService.calculateNewsAnalytics(news);

      return NextResponse.json({
        sentiment: sentimentResult.sentiment,
        sentimentLabel: sentimentResult.sentimentLabel,
        confidence: sentimentResult.confidence,
        overallSentiment: sentimentResult.sentiment,
        sentimentTrend: sentimentResult.sentimentLabel,
        explanation: sentimentResult.explainability.reasoningNarrative,
        keyFactors: sentimentResult.explainability.topPositiveFactors.concat(
          sentimentResult.explainability.topNegativeFactors
        ),
        analytics,
        totalArticles: news.length,
        timeframe,
        lastUpdated: sentimentResult.lastUpdated,
      });
    } else {
      return NextResponse.json(
        { error: "Either text or symbol is required" },
        { status: 400 }
      );
    }

    return NextResponse.json({
      sentiment: sentimentResult.sentiment,
      sentimentLabel: sentimentResult.sentimentLabel,
      confidence: sentimentResult.confidence,
      overallSentiment: sentimentResult.sentiment,
      sentimentTrend: sentimentResult.sentimentLabel,
      explanation: sentimentResult.explainability.reasoningNarrative,
      keyFactors: sentimentResult.explainability.topPositiveFactors.concat(
        sentimentResult.explainability.topNegativeFactors
      ),
      lastUpdated: sentimentResult.lastUpdated,
    });
  } catch (error) {
    console.error("❌ Error analyzing sentiment:", error);
    return NextResponse.json(
      { error: "Failed to analyze sentiment" },
      { status: 500 }
    );
  }
}
