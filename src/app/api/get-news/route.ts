// src/app/api/get-news/route.ts
import { NextRequest, NextResponse } from "next/server";
import { NewsService } from "@/lib/services/news";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const symbol = searchParams.get("symbol") || undefined;
    const limit = parseInt(searchParams.get("limit") || "20");
    const timeframe = searchParams.get("timeframe") || "24h";

    const news = await NewsService.fetchNews({
      symbol,
      sources: ["newsapi", "alphavantage"],
      limit,
      timeframe,
      includeSocial: false, // Simplified - no social media for basic version
    });

    const analytics = NewsService.calculateNewsAnalytics(news);

    return NextResponse.json({
      news,
      analytics,
      metadata: {
        timeframe,
        totalResults: news.length,
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error("❌ Error in GET /api/get-news:", error);
    return NextResponse.json(
      { error: "Failed to fetch news data" },
      { status: 500 }
    );
  }
}
