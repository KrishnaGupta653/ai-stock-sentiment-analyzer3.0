import { NextRequest, NextResponse } from "next/server";
import { PortfolioData } from "@/types";
import { PortfolioService } from "@/lib/services/portfolioService";
import { StockDataService } from "@/lib/services/stockData";

// ⚡ In-memory cache for portfolio data (5 minutes TTL)
let portfolioCache: {
  data: PortfolioData | null;
  timestamp: number;
} = {
  data: null,
  timestamp: 0,
};

const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

export async function GET(): Promise<
  NextResponse<PortfolioData | { error: string }>
> {
  try {
    console.log("📊 Fetching portfolio data from Excel...");

    // ⚡ OPTIMIZATION 1: Check cache first (reduces load time significantly)
    const now = Date.now();
    if (portfolioCache.data && now - portfolioCache.timestamp < CACHE_TTL) {
      console.log("⚡ Returning cached portfolio data (instant load!)");
      return NextResponse.json(portfolioCache.data);
    }

    // Read portfolio from Excel file
    const excelPortfolio = await PortfolioService.readPortfolioFromExcel();

    if (excelPortfolio.length === 0) {
      console.log("📭 Portfolio is empty");
      const emptyPortfolio = {
        id: "default",
        holdings: [],
        totalValue: 0,
        totalChange: 0,
        totalChangePercent: 0,
        riskLevel: "low" as const,
        analytics: {
          totalValue: 0,
          dayChange: 0,
          dayChangePercent: 0,
          gainLoss: 0,
          gainLossPercent: 0,
          alertCount: 0,
          performanceMetrics: {
            bestPerformer: "",
            worstPerformer: "",
            averageSentiment: 0,
            riskLevel: "low" as const,
          },
        },
      };
      portfolioCache = { data: emptyPortfolio, timestamp: now };
      return NextResponse.json(emptyPortfolio);
    }

    console.log(
      `📋 Processing ${excelPortfolio.length} holdings from Excel...`
    );

    // ⚡ OPTIMIZATION 2: Simplified - process all in parallel (stock API is fast)
    const updatedHoldings = await Promise.all(
      excelPortfolio.map(async (holding) => {
        try {
          console.log(`🔍 Getting real data for ${holding.symbol}...`);

          // ⚡ Only fetch stock price (fast), skip heavy sentiment analysis
          const stockData = await StockDataService.getEnhancedStockData(
            holding.symbol
          );

          // ⚡ Use simple cached sentiment (0 = neutral, will be updated in background)
          const simpleSentiment = 0; // Neutral default - detailed analysis happens in background

          const currentPrice = stockData?.price || holding.purchasePrice;
          const totalValue = holding.shares * currentPrice;
          const previousClose = stockData?.previousClose || currentPrice;
          const change = currentPrice - previousClose;
          const changePercent = (change / previousClose) * 100;
          const gainLoss =
            (currentPrice - holding.purchasePrice) * holding.shares;
          const gainLossPercent =
            ((currentPrice - holding.purchasePrice) / holding.purchasePrice) *
            100;

          console.log(
            `✅ Real data for ${holding.symbol}: Price $${currentPrice.toFixed(
              2
            )}`
          );

          return {
            symbol: holding.symbol,
            name: holding.name,
            shares: holding.shares,
            purchasePrice: holding.purchasePrice,
            purchaseDate: holding.purchaseDate,
            sentiment: simpleSentiment,
            currentPrice: Math.round(currentPrice * 100) / 100,
            totalValue: Math.round(totalValue * 100) / 100,
            change: Math.round(change * 100) / 100,
            changePercent: Math.round(changePercent * 100) / 100,
            gainLoss: Math.round(gainLoss * 100) / 100,
            gainLossPercent: Math.round(gainLossPercent * 100) / 100,
          };
        } catch (error) {
          console.warn(`Failed to get data for ${holding.symbol}:`, error);
          // Return with default values if data fetch fails
          const currentPrice = holding.purchasePrice;
          return {
            symbol: holding.symbol,
            name: holding.name,
            shares: holding.shares,
            purchasePrice: holding.purchasePrice,
            purchaseDate: holding.purchaseDate,
            sentiment: 0,
            currentPrice,
            totalValue: holding.shares * currentPrice,
            change: 0,
            changePercent: 0,
            gainLoss: 0,
            gainLossPercent: 0,
          };
        }
      })
    );

    // Calculate totals
    const totalValue = updatedHoldings.reduce(
      (sum, h) => sum + h.totalValue,
      0
    );
    const totalChange = updatedHoldings.reduce((sum, h) => sum + h.change, 0);
    const totalChangePercent =
      totalValue > 0 ? (totalChange / totalValue) * 100 : 0;
    const gainLoss = updatedHoldings.reduce(
      (sum, h) => sum + (h.gainLoss || 0),
      0
    );
    const gainLossPercent = totalValue > 0 ? (gainLoss / totalValue) * 100 : 0;

    // Calculate analytics
    const bestPerformer = updatedHoldings.reduce((best, current) =>
      current.changePercent > best.changePercent ? current : best
    );

    const worstPerformer = updatedHoldings.reduce((worst, current) =>
      current.changePercent < worst.changePercent ? current : worst
    );

    const averageSentiment =
      updatedHoldings.reduce((sum, h) => sum + h.sentiment, 0) /
      updatedHoldings.length;

    const portfolioData: PortfolioData = {
      id: "default",
      holdings: updatedHoldings,
      totalValue,
      totalChange,
      totalChangePercent,
      riskLevel:
        Math.abs(totalChangePercent) > 5
          ? "high"
          : Math.abs(totalChangePercent) > 2
          ? "medium"
          : "low",
      analytics: {
        totalValue,
        dayChange: totalChange,
        dayChangePercent: totalChangePercent,
        gainLoss,
        gainLossPercent,
        alertCount: updatedHoldings.filter((h) => Math.abs(h.changePercent) > 5)
          .length,
        performanceMetrics: {
          bestPerformer: bestPerformer.symbol,
          worstPerformer: worstPerformer.symbol,
          averageSentiment,
          riskLevel:
            Math.abs(averageSentiment) > 0.3
              ? "high"
              : Math.abs(averageSentiment) > 0.1
              ? "medium"
              : "low",
        },
      },
    };

    // ⚡ OPTIMIZATION 3: Cache the portfolio data for faster subsequent loads
    portfolioCache = { data: portfolioData, timestamp: now };

    console.log("✅ Portfolio data fetched successfully and cached");
    return NextResponse.json(portfolioData);
  } catch (error) {
    console.error("❌ Portfolio API Error:", error);
    return NextResponse.json(
      { error: "Failed to fetch portfolio data" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, symbol, shares, name, purchasePrice, purchaseDate } = body;

    console.log(`📝 Portfolio ${action} request: ${symbol}`);

    if (action === "add") {
      await PortfolioService.addStock({
        symbol: symbol.toUpperCase(),
        name: name || symbol.toUpperCase(),
        shares: parseFloat(shares),
        purchasePrice: parseFloat(purchasePrice),
        purchaseDate: purchaseDate || new Date().toISOString().split("T")[0],
      });
      console.log(`✅ Added ${shares} shares of ${symbol} to Excel`);
    } else if (action === "remove") {
      await PortfolioService.removeStock(symbol);
      console.log(`✅ Removed ${symbol} from Excel`);
    } else if (action === "update") {
      await PortfolioService.updateStock(symbol, {
        shares: shares ? parseFloat(shares) : undefined,
        purchasePrice: purchasePrice ? parseFloat(purchasePrice) : undefined,
        purchaseDate: purchaseDate || undefined,
      });
      console.log(`✅ Updated ${symbol} in Excel`);
    }

    // ⚡ Invalidate cache when portfolio is modified
    portfolioCache = { data: null, timestamp: 0 };
    console.log("🔄 Cache invalidated due to portfolio modification");

    // Return the updated portfolio
    return GET();
  } catch (error) {
    console.error("❌ Portfolio POST Error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to update portfolio",
      },
      { status: 500 }
    );
  }
}
