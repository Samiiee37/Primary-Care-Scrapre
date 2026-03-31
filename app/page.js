'use client';
import { useState } from 'react';
import LocationForm from './components/LocationForm';
import CentresTable from './components/CentresTable';

export default function Home() {
  const [loading, setLoading]       = useState(false);
  const [result, setResult]         = useState(null);
  const [error, setError]           = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  const handleScrape = async ({ country, state, city }) => {
    setLoading(true);
    setResult(null);
    setError('');

    try {
      const res = await fetch('/api/scrape-maps', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ country, state, city }),
      });

      const json = await res.json();
      if (!json.success) throw new Error(json.error);

      setResult(json);
      setRefreshKey(k => k + 1); // re-render table with new data
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 py-12 px-4">

      {/* Header */}
      <div className="text-center mb-10">
        <h1 className="text-4xl font-extrabold text-blue-700">🏥 Primary Care Scraper</h1>
        <p className="text-gray-500 mt-2 text-lg">
          Find and collect primary care centres across the USA
        </p>
      </div>

      {/* Scrape Form */}
      <LocationForm onScrape={handleScrape} loading={loading} />

      {/* Success Message */}
      {result && (
        <div className="mt-6 max-w-2xl mx-auto bg-green-50 border border-green-200 rounded-xl p-4 text-center">
          <p className="text-green-700 font-semibold text-lg">✅ Scrape Complete!</p>
          <p className="text-green-600 mt-1">
            Found <span className="font-bold">{result.scraped}</span> centres —{' '}
            <span className="font-bold">{result.saved}</span> saved to database.
          </p>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="mt-6 max-w-2xl mx-auto bg-red-50 border border-red-200 rounded-xl p-4 text-center">
          <p className="text-red-700 font-semibold">❌ Error: {error}</p>
        </div>
      )}

      {/* Data Table */}
      <CentresTable key={refreshKey} />

    </main>
  );
}