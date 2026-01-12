'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';

interface AIProduct {
  name: string;
  price: number;
  category: string;
  description: string;
  reason?: string;
  id?: number;
  thumbnail?: string;
  title?: string;
  brand?: string;
  rating?: number;
}

export default function Home() {
  const [products, setProducts] = useState<AIProduct[]>([]);
  const [recommendations, setRecommendations] = useState<AIProduct[]>([]);
  const [preference, setPreference] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showRecommendations, setShowRecommendations] = useState(false);

  // Fetch default products on mount
  useEffect(() => {
    fetchDefaultProducts();
  }, []);

  const fetchDefaultProducts = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/products');
      const data = await response.json();
      setProducts(data.products || []);
    } catch (err) {
      console.error('Failed to load products:', err);
      setError('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  const handleRecommend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!preference.trim()) return;

    setLoading(true);
    setError('');
    
    try {
      const response = await fetch('/api/recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ preference })
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setError(data.error || 'Failed to get recommendations');
        setRecommendations([]);
        return;
      }

      if (data.recommendations && data.recommendations.length > 0) {
        setRecommendations(data.recommendations);
        setShowRecommendations(true);
      } else {
        setError('No products found matching your preference.');
        setRecommendations([]);
      }
    } catch (err) {
      setError('Failed to connect to AI service. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const displayedProducts = showRecommendations && recommendations.length > 0
    ? recommendations
    : [];

  return (
    <div className="min-h-screen bg-linear-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-gray-900 dark:text-white mb-4">
            🤖 AI Product Finder
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-300">
            Powered by Google Gemini - Describe what you want, get instant recommendations
          </p>
        </div>

        {/* Search Section */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6 mb-8">
          <form onSubmit={handleRecommend} className="space-y-4">
            <div>
              <label htmlFor="preference" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                What are you looking for?
              </label>
              <input
                type="text"
                id="preference"
                value={preference}
                onChange={(e) => setPreference(e.target.value)}
                placeholder="e.g., I want a phone under $500 with good camera"
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
              />
            </div>
            <div className="flex gap-3">
              <button
                type="submit"
                disabled={loading || !preference.trim()}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {loading ? '🔍 Finding products...' : '🚀 Get Recommendations'}
              </button>
            </div>
          </form>
          {error && (
            <div className="mt-4 p-4 bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-200 rounded-lg border border-red-300 dark:border-red-700">
              ℹ️ {error}
            </div>
          )}
        </div>

        {/* Results */}
        {loading && products.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-600 dark:text-gray-400 text-lg">Loading products...</p>
          </div>
        )}

        {/* Show Default Products */}
        {!showRecommendations && products.length > 0 && (
          <>
            <div className="mb-6 p-4 bg-blue-50 dark:bg-blue-900 rounded-lg border border-blue-200 dark:border-blue-700">
              <h2 className="text-xl font-semibold text-blue-900 dark:text-blue-100">
                📦 Featured Products
              </h2>
              <p className="text-blue-700 dark:text-blue-300 mt-1">
                Explore our catalog or search for AI recommendations above
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.slice(0, 12).map((product) => (
                <div
                  key={product.id}
                  className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden hover:shadow-2xl transition-all transform hover:-translate-y-1"
                >
                  <div className="relative h-48 bg-gray-100 dark:bg-gray-700">
                    {product.thumbnail && (
                      <Image
                        src={product.thumbnail}
                        alt={product.title || 'Product'}
                        fill
                        className="object-contain p-4"
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      />
                    )}
                  </div>
                  <div className="bg-gradient-to-r from-gray-400 to-gray-500 text-white px-4 py-3 h-12 flex items-center">
                    <h3 className="font-bold text-sm line-clamp-1">{product.title}</h3>
                  </div>
                  <div className="p-5">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                        ${Math.round(product.price)}
                      </span>
                      <span className="text-xs bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200 px-3 py-1 rounded-full">
                        {product.category}
                      </span>
                    </div>
                    <p className="text-gray-600 dark:text-gray-300 mb-3 text-sm line-clamp-3">
                      {product.description}
                    </p>
                    {product.rating && (
                      <div className="text-sm text-yellow-600 dark:text-yellow-400">
                        ⭐ {product.rating.toFixed(1)}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* Show AI Recommendations */}
        {showRecommendations && recommendations.length > 0 && (
          <>
            <div className="mb-6 p-4 bg-green-50 dark:bg-green-900 rounded-lg border border-green-200 dark:border-green-700">
              <h2 className="text-xl font-semibold text-green-900 dark:text-green-100">
                ✨ AI Recommendations for: "{preference}"
              </h2>
              <p className="text-green-700 dark:text-green-300 mt-1">
                Found {recommendations.length} great options
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {recommendations.map((product, index) => (
                <div
                  key={index}
                  className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden hover:shadow-2xl transition-all transform hover:-translate-y-1"
                >
                  <div className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white px-4 py-3">
                    <h3 className="font-bold text-lg">{product.name}</h3>
                  </div>
                  <div className="p-5">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-3xl font-bold text-blue-600 dark:text-blue-400">
                        ${product.price}
                      </span>
                      <span className="text-xs bg-indigo-100 dark:bg-indigo-900 text-indigo-800 dark:text-indigo-200 px-3 py-1 rounded-full">
                        {product.category}
                      </span>
                    </div>
                    <p className="text-gray-600 dark:text-gray-300 mb-4 text-sm">
                      {product.description}
                    </p>
                    <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900 rounded-lg border border-blue-200 dark:border-blue-700">
                      <p className="text-sm text-blue-900 dark:text-blue-100">
                        <strong>✓ Why this:</strong> {product.reason}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-8 text-center">
              <button
                onClick={() => {
                  setShowRecommendations(false);
                  setPreference('');
                  setRecommendations([]);
                }}
                className="bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-800 dark:text-white font-semibold py-2 px-6 rounded-lg transition-colors"
              >
                ← Back to All Products
              </button>
            </div>
          </>
        )}

        {!showRecommendations && (
          <div className="text-center py-12">
            <p className="text-gray-600 dark:text-gray-400 text-lg">
              Start by entering your product preferences above 👆
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
