// src/lib/envValidation.ts - Environment Variable Validation
export interface EnvValidationResult {
  isValid: boolean;
  missing: string[];
  optional: string[];
  configured: string[];
}

export interface ApiConfig {
  name: string;
  envVar: string;
  required: boolean;
  description: string;
}

export const API_CONFIGS: ApiConfig[] = [
  // Required APIs
  {
    name: "Alpha Vantage",
    envVar: "ALPHA_VANTAGE_API_KEY",
    required: true,
    description: "Primary US stock data source",
  },
  {
    name: "Google Gemini",
    envVar: "GOOGLE_GEMINI_API_KEY",
    required: true,
    description: "AI sentiment analysis",
  },
  {
    name: "News API",
    envVar: "NEWS_API_KEY",
    required: true,
    description: "Financial news aggregation",
  },
  {
    name: "Email SMTP",
    envVar: "SMTP_USER",
    required: true,
    description: "Newsletter email delivery",
  },

  // Optional APIs
  {
    name: "Finnhub",
    envVar: "FINNHUB_API_KEY",
    required: false,
    description: "Backup stock data source",
  },
  {
    name: "OpenAI",
    envVar: "OPENAI_API_KEY",
    required: false,
    description: "Alternative AI analysis",
  },
  {
    name: "Polygon",
    envVar: "POLYGON_API_KEY",
    required: false,
    description: "Advanced market data",
  },
  {
    name: "FMP",
    envVar: "FMP_API_KEY",
    required: false,
    description: "Financial modeling data",
  },
  {
    name: "Marketstack",
    envVar: "MARKETSTACK_API_KEY",
    required: false,
    description: "End-of-day stock data",
  },
  {
    name: "Twitter",
    envVar: "TWITTER_BEARER_TOKEN",
    required: false,
    description: "Social sentiment analysis",
  },
];

export class EnvValidator {
  /**
   * Validate all environment variables
   */
  static validateEnvironment(): EnvValidationResult {
    const missing: string[] = [];
    const optional: string[] = [];
    const configured: string[] = [];

    API_CONFIGS.forEach((config) => {
      const value = process.env[config.envVar];

      if (!value || value.trim() === "") {
        if (config.required) {
          missing.push(`${config.name} (${config.envVar})`);
        } else {
          optional.push(`${config.name} (${config.envVar})`);
        }
      } else {
        configured.push(`${config.name} (${config.envVar})`);
      }
    });

    return {
      isValid: missing.length === 0,
      missing,
      optional,
      configured,
    };
  }

  /**
   * Get setup recommendations based on missing APIs
   */
  static getSetupRecommendations(): string[] {
    const validation = this.validateEnvironment();
    const recommendations: string[] = [];

    if (validation.missing.length > 0) {
      recommendations.push("🔴 Critical: Configure required APIs first");
      validation.missing.forEach((api) => {
        const config = API_CONFIGS.find(
          (c) => `${c.name} (${c.envVar})` === api
        );
        if (config) {
          recommendations.push(`   • ${config.name}: ${config.description}`);
        }
      });
    }

    if (validation.optional.length > 0) {
      recommendations.push(
        "🟡 Optional: Consider adding these for enhanced features"
      );
      validation.optional.forEach((api) => {
        const config = API_CONFIGS.find(
          (c) => `${c.name} (${c.envVar})` === api
        );
        if (config) {
          recommendations.push(`   • ${config.name}: ${config.description}`);
        }
      });
    }

    if (validation.isValid) {
      recommendations.push("✅ All required APIs are configured!");
      recommendations.push("🚀 Your application is ready for production");
    }

    return recommendations;
  }

  /**
   * Check if specific feature is available
   */
  static isFeatureAvailable(feature: string): boolean {
    switch (feature.toLowerCase()) {
      case "stock-data":
        return !!(
          process.env.ALPHA_VANTAGE_API_KEY || process.env.FINNHUB_API_KEY
        );
      case "ai-sentiment":
        return !!(
          process.env.GOOGLE_GEMINI_API_KEY || process.env.OPENAI_API_KEY
        );
      case "news":
        return !!process.env.NEWS_API_KEY;
      case "email":
        return !!(process.env.SMTP_USER && process.env.SMTP_PASS);
      case "social-sentiment":
        return !!process.env.TWITTER_BEARER_TOKEN;
      case "advanced-data":
        return !!(process.env.POLYGON_API_KEY || process.env.FMP_API_KEY);
      default:
        return false;
    }
  }

  /**
   * Generate configuration status for health checks
   */
  static getHealthStatus() {
    const validation = this.validateEnvironment();

    return {
      environment: {
        status: validation.isValid ? "healthy" : "warning",
        configured: validation.configured.length,
        missing: validation.missing.length,
        optional: validation.optional.length,
        features: {
          stockData: this.isFeatureAvailable("stock-data"),
          aiSentiment: this.isFeatureAvailable("ai-sentiment"),
          news: this.isFeatureAvailable("news"),
          email: this.isFeatureAvailable("email"),
          socialSentiment: this.isFeatureAvailable("social-sentiment"),
          advancedData: this.isFeatureAvailable("advanced-data"),
        },
      },
    };
  }
}
