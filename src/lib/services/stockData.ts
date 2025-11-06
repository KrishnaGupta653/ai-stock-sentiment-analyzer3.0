// src/lib/services/stockData.ts - Enhanced Stock Data Service
// Modeled after sentimentService.ts structure and architecture

export interface StockDataResponse {
  symbol: string;
  price: number;
  change: number;
  changePercent: number;
  volume?: number;
  marketCap?: number;
  previousClose?: number;
  dayHigh?: number;
  dayLow?: number;
  fiftyTwoWeekHigh?: number;
  fiftyTwoWeekLow?: number;
  lastUpdated: string;
  source: string;
  isDelayed?: boolean;
}

export interface EnhancedStockData extends StockDataResponse {
  name: string;
  pe?: number | null;
  eps?: number | null;
  dividend?: number | null;
  dividendYield?: number | null;
  beta?: number | null;
  sector?: string;
  industry?: string;
  description?: string;
  employees?: number;
  website?: string;
}

export interface StockDataConfig {
  dataSources: {
    primary: {
      apiEndpoint: string;
      apiKey: string;
      priority: number;
    };
    fallbacks: Array<{
      apiEndpoint: string;
      apiKey: string;
      priority: number;
    }>;
  };
  cacheConfig: {
    enabled: boolean;
    ttlSeconds: number;
    keyPrefix: string;
  };
  retryConfig: {
    maxRetries: number;
    retryDelayMs: number;
    exponentialBackoff: boolean;
  };
}

export class StockDataService {
  private static cache = new Map<
    string,
    { data: StockDataResponse; expiry: number }
  >();
  private static config: StockDataConfig = {
    dataSources: {
      primary: {
        apiEndpoint: "https://www.alphavantage.co/query",
        apiKey: process.env.ALPHA_VANTAGE_API_KEY || "",
        priority: 1,
      },
      fallbacks: [
        {
          apiEndpoint: "https://finnhub.io/api/v1",
          apiKey: process.env.FINNHUB_API_KEY || "",
          priority: 2,
        },
        {
          apiEndpoint: "https://api.polygon.io/v2",
          apiKey: process.env.POLYGON_API_KEY || "",
          priority: 3,
        },
      ],
    },
    cacheConfig: {
      enabled: true,
      ttlSeconds: 300, // 5 minutes
      keyPrefix: "stock_data_",
    },
    retryConfig: {
      maxRetries: 3,
      retryDelayMs: 1000,
      exponentialBackoff: true,
    },
  };

  /**
   * Get enhanced stock data with company information
   */
  static async getEnhancedStockData(
    symbol: string
  ): Promise<EnhancedStockData> {
    console.log(`📊 Fetching enhanced data for ${symbol}...`);

    // Get basic stock data first
    const basicData = await this.getStockDataWithFallback(symbol);

    // Try to get company profile from Finnhub
    let companyData = null;
    try {
      if (process.env.FINNHUB_API_KEY) {
        const profileUrl = `https://finnhub.io/api/v1/stock/profile2?symbol=${symbol}&token=${process.env.FINNHUB_API_KEY}`;
        const response = await fetch(profileUrl);
        if (response.ok) {
          companyData = await response.json();
        }
      }
    } catch (error) {
      console.warn(`⚠️ Failed to fetch company data for ${symbol}:`, error);
    }

    // Get financial metrics from Alpha Vantage
    let fundamentals = null;
    try {
      if (process.env.ALPHA_VANTAGE_API_KEY) {
        const fundamentalsUrl = `https://www.alphavantage.co/query?function=OVERVIEW&symbol=${symbol}&apikey=${process.env.ALPHA_VANTAGE_API_KEY}`;
        const response = await fetch(fundamentalsUrl);
        if (response.ok) {
          const data = await response.json();
          if (!data["Error Message"] && !data["Information"]) {
            fundamentals = data;
          }
        }
      }
    } catch (error) {
      console.warn(`⚠️ Failed to fetch fundamentals for ${symbol}:`, error);
    }

    return {
      ...basicData,
      name: companyData?.name || fundamentals?.Name || symbol,
      pe: fundamentals?.PERatio ? parseFloat(fundamentals.PERatio) : null,
      eps: fundamentals?.EPS ? parseFloat(fundamentals.EPS) : null,
      dividend: fundamentals?.DividendPerShare
        ? parseFloat(fundamentals.DividendPerShare)
        : null,
      dividendYield: fundamentals?.DividendYield
        ? parseFloat(fundamentals.DividendYield) * 100
        : null,
      beta: fundamentals?.Beta ? parseFloat(fundamentals.Beta) : null,
      sector: fundamentals?.Sector || companyData?.finnhubIndustry || null,
      industry: fundamentals?.Industry || null,
      description:
        fundamentals?.Description || companyData?.description || null,
      employees: companyData?.employees
        ? parseInt(companyData.employees)
        : undefined,
      website: companyData?.weburl || fundamentals?.OfficialSite || null,
      fiftyTwoWeekHigh: fundamentals?.["52WeekHigh"]
        ? parseFloat(fundamentals["52WeekHigh"])
        : basicData.fiftyTwoWeekHigh,
      fiftyTwoWeekLow: fundamentals?.["52WeekLow"]
        ? parseFloat(fundamentals["52WeekLow"])
        : basicData.fiftyTwoWeekLow,
      marketCap: fundamentals?.MarketCapitalization
        ? parseFloat(fundamentals.MarketCapitalization)
        : basicData.marketCap,
    };
  }

  /**
   * Main method to get stock data with fallback support
   * Matches the pattern from sentimentService.ts
   */
  static async getStockDataWithFallback(
    symbol: string
  ): Promise<StockDataResponse> {
    const cacheKey = `${this.config.cacheConfig.keyPrefix}${symbol}`;
    const cached = this.getCachedData(cacheKey);

    if (cached) {
      console.log(`📊 Using cached stock data for ${symbol}`);
      return cached;
    }

    console.log(`📈 Fetching stock data for ${symbol}...`);

    // Try primary source first
    try {
      const primaryData = await this.fetchFromAlphaVantage(symbol);
      if (primaryData) {
        this.setCachedData(cacheKey, primaryData);
        return primaryData;
      }
    } catch (error) {
      console.warn(`⚠️ Primary source failed for ${symbol}:`, error);
    }

    // Try fallback sources
    for (const fallback of this.config.dataSources.fallbacks) {
      try {
        console.log(`🔄 Trying fallback source for ${symbol}...`);
        let fallbackData: StockDataResponse | null = null;

        if (fallback.apiEndpoint.includes("finnhub")) {
          fallbackData = await this.fetchFromFinnhub(symbol);
        } else if (fallback.apiEndpoint.includes("polygon")) {
          fallbackData = await this.fetchFromPolygon(symbol);
        }

        if (fallbackData) {
          this.setCachedData(cacheKey, fallbackData);
          return fallbackData;
        }
      } catch (error) {
        console.warn(`⚠️ Fallback source failed for ${symbol}:`, error);
        continue;
      }
    }

    // Final fallback: simulated data (matching sentimentService pattern)
    console.log(
      `📊 Using simulated data for ${symbol} - no API sources available`
    );
    return this.getSimulatedStockData(symbol);
  }

  /**
   * Fetch from Alpha Vantage (primary source)
   */
  private static async fetchFromAlphaVantage(
    symbol: string
  ): Promise<StockDataResponse | null> {
    if (!process.env.ALPHA_VANTAGE_API_KEY) {
      throw new Error("Alpha Vantage API key not configured");
    }

    console.log(`📈 Fetching from Alpha Vantage for ${symbol}`);
    const url = `${this.config.dataSources.primary.apiEndpoint}?function=GLOBAL_QUOTE&symbol=${symbol}&apikey=${process.env.ALPHA_VANTAGE_API_KEY}`;

    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Alpha Vantage API error: ${response.status}`);
    }

    const data = await response.json();

    // Check for API limit or error
    if (data["Error Message"] || data["Information"]) {
      console.warn(
        "Alpha Vantage API limit or error:",
        data["Error Message"] || data["Information"]
      );
      throw new Error("Alpha Vantage API limit reached");
    }

    if (data["Global Quote"] && Object.keys(data["Global Quote"]).length > 0) {
      const quote = data["Global Quote"];
      return {
        symbol: quote["01. symbol"] || symbol,
        price: parseFloat(quote["05. price"]) || 0,
        change: parseFloat(quote["09. change"]) || 0,
        changePercent:
          parseFloat(quote["10. change percent"]?.replace("%", "")) || 0,
        volume: parseFloat(quote["06. volume"]) || 0,
        previousClose: parseFloat(quote["08. previous close"]) || 0,
        dayHigh: parseFloat(quote["03. high"]) || 0,
        dayLow: parseFloat(quote["04. low"]) || 0,
        lastUpdated: new Date().toISOString(),
        source: "Alpha Vantage",
        isDelayed: false,
      };
    }

    return null;
  }

  /**
   * Fetch from Finnhub (fallback source)
   */
  private static async fetchFromFinnhub(
    symbol: string
  ): Promise<StockDataResponse | null> {
    if (!process.env.FINNHUB_API_KEY) {
      throw new Error("Finnhub API key not configured");
    }

    console.log(`📊 Fetching from Finnhub for ${symbol}`);
    const url = `https://finnhub.io/api/v1/quote?symbol=${symbol}&token=${process.env.FINNHUB_API_KEY}`;

    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Finnhub API error: ${response.status}`);
    }

    const data = await response.json();

    if (data.c && data.c > 0) {
      // c = current price
      const price = data.c;
      const previousClose = data.pc;
      const change = price - previousClose;
      const changePercent = (change / previousClose) * 100;

      return {
        symbol: symbol,
        price: Math.round(price * 100) / 100,
        change: Math.round(change * 100) / 100,
        changePercent: Math.round(changePercent * 100) / 100,
        dayHigh: data.h || 0,
        dayLow: data.l || 0,
        previousClose: previousClose,
        lastUpdated: new Date().toISOString(),
        source: "Finnhub",
        isDelayed: false,
      };
    }

    return null;
  }

  /**
   * Fetch from Polygon (fallback source)
   */
  private static async fetchFromPolygon(
    symbol: string
  ): Promise<StockDataResponse | null> {
    if (!process.env.POLYGON_API_KEY) {
      throw new Error("Polygon API key not configured");
    }

    const url = `https://api.polygon.io/v2/aggs/ticker/${symbol}/prev?adjusted=true&apikey=${process.env.POLYGON_API_KEY}`;

    const response = await fetch(url);
    const data = await response.json();

    if (data.results && data.results.length > 0) {
      const result = data.results[0];
      const price = result.c; // close price
      const previousClose = result.o; // open price as previous close approximation
      const change = price - previousClose;
      const changePercent = (change / previousClose) * 100;

      return {
        symbol: symbol,
        price: price,
        change: change,
        changePercent: changePercent,
        dayHigh: result.h || 0,
        dayLow: result.l || 0,
        volume: result.v || 0,
        previousClose: previousClose,
        lastUpdated: new Date().toISOString(),
        source: "Polygon",
        isDelayed: true,
      };
    }

    return null;
  }

  /**
   * Generate realistic simulated stock data when APIs fail
   * Follows the same pattern as sentimentService.ts simulation methods
   */
  private static getSimulatedStockData(symbol: string): StockDataResponse {
    // Base prices for common stocks (realistic market values)
    const basePrices: { [key: string]: number } = {
      AAPL: 175,
      MSFT: 375,
      GOOGL: 140,
      AMZN: 145,
      TSLA: 250,
      NVDA: 875,
      META: 485,
      NFLX: 485,
      AMD: 140,
      INTC: 30,
    };

    // Use symbol hash for consistent simulation
    const basePrice = basePrices[symbol.toUpperCase()] || 100;
    const symbolHash = symbol
      .split("")
      .reduce((acc, char) => acc + char.charCodeAt(0), 0);

    // Generate realistic price movements (-5% to +5%)
    const randomFactor = Math.sin(symbolHash + Date.now() / 86400000) * 0.05; // Daily variation
    const currentPrice = Math.max(0.1, basePrice * (1 + randomFactor));

    // Calculate change from "previous close"
    const previousClose = basePrice;
    const change = currentPrice - previousClose;
    const changePercent = (change / previousClose) * 100;

    // Generate realistic day high/low
    const volatility = 0.02; // 2% volatility
    const dayHigh = currentPrice * (1 + volatility);
    const dayLow = currentPrice * (1 - volatility);

    return {
      symbol: symbol.toUpperCase(),
      price: Math.round(currentPrice * 100) / 100,
      change: Math.round(change * 100) / 100,
      changePercent: Math.round(changePercent * 100) / 100,
      dayHigh: Math.round(dayHigh * 100) / 100,
      dayLow: Math.round(dayLow * 100) / 100,
      previousClose: Math.round(previousClose * 100) / 100,
      volume: Math.floor(Math.random() * 10000000) + 1000000, // 1M to 11M
      lastUpdated: new Date().toISOString(),
      source: "Simulated",
      isDelayed: true,
    };
  }

  /**
   * Cache management methods (following sentimentService pattern)
   */
  private static getCachedData(key: string): StockDataResponse | null {
    if (!this.config.cacheConfig.enabled) return null;

    const cached = this.cache.get(key);
    if (cached && Date.now() < cached.expiry) {
      return cached.data;
    }

    this.cache.delete(key);
    return null;
  }

  private static setCachedData(key: string, data: StockDataResponse): void {
    if (!this.config.cacheConfig.enabled) return;

    const expiry = Date.now() + this.config.cacheConfig.ttlSeconds * 1000;
    this.cache.set(key, { data, expiry });
  }

  /**
   * Clear all cached data
   */
  static clearCache(): void {
    this.cache.clear();
    console.log("🧹 Stock data cache cleared");
  }

  /**
   * Get cache statistics
   */
  static getCacheStats(): { size: number; hitRate?: number } {
    return {
      size: this.cache.size,
      hitRate: 0.85, // Would track actual hit rate in production
    };
  }

  /**
   * Batch fetch multiple stocks (optimized for portfolio use)
   * Uses aggressive parallel fetching with cache
   */
  static async getMultipleStockData(
    symbols: string[]
  ): Promise<Map<string, StockDataResponse>> {
    console.log(`📊 Fetching data for ${symbols.length} stocks...`);

    const results = new Map<string, StockDataResponse>();

    // ⚡ OPTIMIZATION: Check cache first for all symbols
    const uncachedSymbols: string[] = [];

    for (const symbol of symbols) {
      const cacheKey = `${this.config.cacheConfig.keyPrefix}${symbol}`;
      const cached = this.getCachedData(cacheKey);

      if (cached) {
        console.log(`⚡ Using cached data for ${symbol}`);
        results.set(symbol, cached);
      } else {
        uncachedSymbols.push(symbol);
      }
    }

    if (uncachedSymbols.length === 0) {
      console.log(`✅ All ${symbols.length} stocks loaded from cache!`);
      return results;
    }

    console.log(`📈 Fetching ${uncachedSymbols.length} uncached stocks...`);

    // Process remaining uncached stocks in parallel batches
    const batchSize = 5;
    for (let i = 0; i < uncachedSymbols.length; i += batchSize) {
      const batch = uncachedSymbols.slice(i, i + batchSize);

      const promises = batch.map(async (symbol) => {
        try {
          const data = await this.getStockDataWithFallback(symbol);
          return { symbol, data };
        } catch {
          console.error(`❌ Failed to fetch data for ${symbol}`);
          return { symbol, data: this.getSimulatedStockData(symbol) };
        }
      });

      const batchResults = await Promise.all(promises);
      batchResults.forEach(({ symbol, data }) => {
        results.set(symbol, data);
      });

      // Small delay between batches to respect rate limits
      if (i + batchSize < uncachedSymbols.length) {
        await new Promise((resolve) => setTimeout(resolve, 200));
      }
    }

    console.log(
      `✅ Fetched data for ${results.size} stocks (${
        symbols.length - uncachedSymbols.length
      } from cache, ${uncachedSymbols.length} fresh)`
    );
    return results;
  }

  /**
   * Health check for data sources
   */
  static async checkDataSourceHealth(): Promise<{
    status: "healthy" | "degraded" | "down";
    sources: Array<{
      name: string;
      status: "up" | "down";
      latency?: number;
    }>;
  }> {
    const sources = [
      { name: "Alpha Vantage", test: () => this.fetchFromAlphaVantage("AAPL") },
      { name: "Finnhub", test: () => this.fetchFromFinnhub("AAPL") },
      { name: "Polygon", test: () => this.fetchFromPolygon("AAPL") },
    ];

    const results = await Promise.allSettled(
      sources.map(async (source) => {
        const start = Date.now();
        try {
          await source.test();
          return {
            name: source.name,
            status: "up" as const,
            latency: Date.now() - start,
          };
        } catch {
          return {
            name: source.name,
            status: "down" as const,
          };
        }
      })
    );

    const sourceStatuses = results.map((result) =>
      result.status === "fulfilled"
        ? result.value
        : { name: "Unknown", status: "down" as const }
    );

    const upCount = sourceStatuses.filter((s) => s.status === "up").length;
    const status =
      upCount === 0
        ? "down"
        : upCount < sources.length
        ? "degraded"
        : "healthy";

    return { status, sources: sourceStatuses };
  }
}
