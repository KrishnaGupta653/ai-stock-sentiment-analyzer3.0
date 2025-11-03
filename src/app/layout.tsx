import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import Link from 'next/link'
import { TrendingUp, Home, BarChart, Briefcase, Newspaper } from 'lucide-react'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'AI Stock Sentiment Analyzer',
  description: 'Real-time sentiment analysis for smarter investment decisions',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <Link href="/" className="flex items-center space-x-2">
                <TrendingUp className="w-8 h-8 text-blue-600" />
                <span className="text-xl font-bold text-gray-900">Stock Sentiment AI</span>
              </Link>
              
              <div className="hidden md:flex items-center space-x-8">
                <Link href="/" className="flex items-center space-x-1 text-gray-600 hover:text-blue-600 transition-colors">
                  <Home className="w-4 h-4" />
                  <span>Home</span>
                </Link>
                <Link href="/dashboard" className="flex items-center space-x-1 text-gray-600 hover:text-blue-600 transition-colors">
                  <BarChart className="w-4 h-4" />
                  <span>Dashboard</span>
                </Link>
                <Link href="/portfolio" className="flex items-center space-x-1 text-gray-600 hover:text-blue-600 transition-colors">
                  <Briefcase className="w-4 h-4" />
                  <span>Portfolio</span>
                </Link>
                <Link href="/newsletter" className="flex items-center space-x-1 text-gray-600 hover:text-blue-600 transition-colors">
                  <Newspaper className="w-4 h-4" />
                  <span>Newsletter</span>
                </Link>
              </div>
              
              <div className="md:hidden">
                <button className="text-gray-600 hover:text-gray-900">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </nav>
        {children}
      </body>
    </html>
  )
}
