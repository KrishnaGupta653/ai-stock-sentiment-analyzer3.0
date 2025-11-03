'use client';

import React, { useState } from 'react';
import { Info, TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface SentimentTooltipProps {
  sentiment: number;
  symbol: string;
  detailedAnalysis?: {
    factors: string[];
    breakdown: { positive: number; negative: number; neutral: number };
    marketFactors: Array<{ name: string; impact: number; description: string }>;
    explanation: string;
  };
}

export default function SentimentTooltip({ sentiment, symbol, detailedAnalysis }: SentimentTooltipProps) {
  const [isVisible, setIsVisible] = useState(false);

  const getSentimentColor = (value: number) => {
    if (value > 0.3) return 'text-green-600 bg-green-50';
    if (value > 0.1) return 'text-green-500 bg-green-50';
    if (value < -0.3) return 'text-red-600 bg-red-50';
    if (value < -0.1) return 'text-red-500 bg-red-50';
    return 'text-gray-600 bg-gray-50';
  };

  const getSentimentIcon = (value: number) => {
    if (value > 0.1) return <TrendingUp className="w-4 h-4" />;
    if (value < -0.1) return <TrendingDown className="w-4 h-4" />;
    return <Minus className="w-4 h-4" />;
  };

  const getSentimentLabel = (value: number) => {
    if (value > 0.7) return "Very Bullish";
    if (value > 0.3) return "Bullish";
    if (value > 0.1) return "Slightly Bullish";
    if (value < -0.7) return "Very Bearish";
    if (value < -0.3) return "Bearish";
    if (value < -0.1) return "Slightly Bearish";
    return "Neutral";
  };

  const sentimentPercentage = Math.round(sentiment * 100);
  const absPercentage = Math.abs(sentimentPercentage);

  return (
    <div className="relative">
      <div
        className={`inline-flex items-center px-3 py-1 text-sm font-medium rounded-full cursor-help ${getSentimentColor(sentiment)}`}
        onMouseEnter={() => setIsVisible(true)}
        onMouseLeave={() => setIsVisible(false)}
      >
        {getSentimentIcon(sentiment)}
        <span className="ml-1">{absPercentage}%</span>
        <Info className="w-3 h-3 ml-1 opacity-70" />
      </div>

      {isVisible && (
        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 w-80 bg-white border border-gray-200 rounded-lg shadow-lg p-4 z-50">
          {/* Header */}
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-gray-900">
              {symbol} Sentiment Analysis
            </h3>
            <span className={`px-2 py-1 text-xs font-medium rounded ${getSentimentColor(sentiment)}`}>
              {getSentimentLabel(sentiment)}
            </span>
          </div>

          {/* Sentiment Score */}
          <div className="mb-4">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm text-gray-600">Sentiment Score</span>
              <span className="font-medium">{sentimentPercentage}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className={`h-2 rounded-full ${sentiment > 0
                    ? 'bg-gradient-to-r from-green-400 to-green-600'
                    : sentiment < 0
                      ? 'bg-gradient-to-r from-red-400 to-red-600'
                      : 'bg-gray-400'
                  }`}
                style={{
                  width: `${Math.abs(sentiment) * 100}%`,
                  marginLeft: sentiment < 0 ? `${(1 + sentiment) * 100}%` : '0'
                }}
              />
            </div>
          </div>

          {/* Breakdown */}
          {detailedAnalysis?.breakdown && (
            <div className="mb-4">
              <h4 className="text-sm font-medium text-gray-700 mb-2">Sentiment Breakdown</h4>
              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-green-600">Positive</span>
                  <span>{detailedAnalysis.breakdown.positive}%</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-red-600">Negative</span>
                  <span>{detailedAnalysis.breakdown.negative}%</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-gray-600">Neutral</span>
                  <span>{detailedAnalysis.breakdown.neutral}%</span>
                </div>
              </div>
            </div>
          )}

          {/* Key Factors */}
          {detailedAnalysis?.factors && detailedAnalysis.factors.length > 0 && (
            <div className="mb-4">
              <h4 className="text-sm font-medium text-gray-700 mb-2">Key Factors</h4>
              <div className="space-y-1">
                {detailedAnalysis.factors.slice(0, 4).map((factor, index) => (
                  <div key={index} className="text-xs text-gray-600">
                    {factor}
                  </div>
                ))}
                {detailedAnalysis.factors.length > 4 && (
                  <div className="text-xs text-gray-500 italic">
                    +{detailedAnalysis.factors.length - 4} more factors...
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Market Factors */}
          {detailedAnalysis?.marketFactors && detailedAnalysis.marketFactors.length > 0 && (
            <div className="mb-4">
              <h4 className="text-sm font-medium text-gray-700 mb-2">Market Context</h4>
              <div className="space-y-1">
                {detailedAnalysis.marketFactors.map((factor, index) => (
                  <div key={index} className="flex justify-between items-center text-xs">
                    <span className="text-gray-600">{factor.name}</span>
                    <span className={`font-medium ${factor.impact > 0 ? 'text-green-600' : factor.impact < 0 ? 'text-red-600' : 'text-gray-600'
                      }`}>
                      {factor.impact > 0 ? '+' : ''}{(factor.impact * 100).toFixed(1)}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Explanation */}
          {detailedAnalysis?.explanation && (
            <div className="border-t border-gray-100 pt-3">
              <h4 className="text-sm font-medium text-gray-700 mb-2">Summary</h4>
              <p className="text-xs text-gray-600 leading-relaxed">
                {detailedAnalysis.explanation}
              </p>
            </div>
          )}

          {/* Arrow pointing down */}
          <div className="absolute top-full left-1/2 transform -translate-x-1/2">
            <div className="w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-200"></div>
            <div className="w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-white absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-px"></div>
          </div>
        </div>
      )}
    </div>
  );
}
