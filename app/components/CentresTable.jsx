'use client';
import { useState, useEffect } from 'react';

export default function CentresTable() {
  const [centres, setCentres]   = useState([]);
  const [search, setSearch]     = useState('');
  const [state, setState]       = useState('');
  const [loading, setLoading]   = useState(false);
  const [total, setTotal]       = useState(0);

  const US_STATES = [
    'Alabama','Alaska','Arizona','Arkansas','California','Colorado',
    'Connecticut','Delaware','Florida','Georgia','Hawaii','Idaho',
    'Illinois','Indiana','Iowa','Kansas','Kentucky','Louisiana',
    'Maine','Maryland','Massachusetts','Michigan','Minnesota',
    'Mississippi','Missouri','Montana','Nebraska','Nevada',
    'New Hampshire','New Jersey','New Mexico','New York',
    'North Carolina','North Dakota','Ohio','Oklahoma','Oregon',
    'Pennsylvania','Rhode Island','South Carolina','South Dakota',
    'Tennessee','Texas','Utah','Vermont','Virginia','Washington',
    'West Virginia','Wisconsin','Wyoming'
  ];

  const fetchCentres = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (state)  params.set('state', state);

      const res  = await fetch(`/api/centres?${params}`);
      const json = await res.json();

      if (json.success) {
        setCentres(json.data);
        setTotal(json.data.length);
      }
    } catch (err) {
      console.error('Failed to fetch centres:', err);
    } finally {
      setLoading(false);
    }
  };

  // Fetch on mount and whenever filters change
  useEffect(() => {
    fetchCentres();
  }, [search, state]);

  const handleExport = () => {
    window.location.href = '/api/export';
  };

  return (
    <div className="w-full max-w-7xl mx-auto mt-10 px-4">

      {/* Section Header */}
      <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">📋 Scraped Centres</h2>
          <p className="text-sm text-gray-500 mt-0.5">
            {loading ? 'Loading...' : `${total} centre${total !== 1 ? 's' : ''} found`}
          </p>
        </div>

        {/* Export Button */}
        <button
          onClick={handleExport}
          className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-medium transition-all active:scale-95"
        >
          📥 Export CSV
        </button>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex flex-wrap gap-3 mb-5">
        <input
          type="text"
          placeholder="🔎 Search by name..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="flex-1 min-w-[200px] px-4 py-2 border border-gray-300 rounded-lg text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <select
          value={state}
          onChange={e => setState(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg text-gray-800 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">All States</option>
          {US_STATES.map(s => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        {(search || state) && (
          <button
            onClick={() => { setSearch(''); setState(''); }}
            className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-lg transition-all"
          >
            ✕ Clear
          </button>
        )}
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-gray-200 shadow-sm">
        <table className="w-full text-sm text-left">
          <thead className="bg-blue-600 text-white text-xs uppercase tracking-wider">
            <tr>
              <th className="px-4 py-3">#</th>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Address</th>
              <th className="px-4 py-3">City</th>
              <th className="px-4 py-3">State</th>
              <th className="px-4 py-3">ZIP</th>
              <th className="px-4 py-3">Phone</th>
              <th className="px-4 py-3">Rating</th>
              <th className="px-4 py-3">Website</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr>
                <td colSpan={9} className="text-center py-10 text-gray-400">
                  <div className="flex items-center justify-center gap-2">
                    <svg className="animate-spin h-5 w-5 text-blue-500" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                    </svg>
                    Loading centres...
                  </div>
                </td>
              </tr>
            ) : centres.length === 0 ? (
              <tr>
                <td colSpan={9} className="text-center py-10 text-gray-400">
                  No centres found. Try scraping a location first!
                </td>
              </tr>
            ) : (
              centres.map((c, i) => (
                <tr
                  key={c._id}
                  className={`hover:bg-blue-50 transition-colors ${i % 2 === 0 ? 'bg-white' : 'bg-gray-50'}`}
                >
                  <td className="px-4 py-3 text-gray-400 font-mono">{i + 1}</td>
                  <td className="px-4 py-3 font-semibold text-gray-800 max-w-[200px]">
                    {c.mapsUrl ? (
                      <a href={c.mapsUrl} target="_blank" rel="noopener noreferrer"
                        className="hover:text-blue-600 hover:underline">
                        {c.name}
                      </a>
                    ) : c.name}
                  </td>
                  <td className="px-4 py-3 text-gray-600 max-w-[200px]">{c.address || '—'}</td>
                  <td className="px-4 py-3 text-gray-600">{c.city || '—'}</td>
                  <td className="px-4 py-3">
                    <span className="bg-blue-100 text-blue-700 text-xs font-medium px-2 py-0.5 rounded-full">
                      {c.state || '—'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-600 font-mono">{c.zip || '—'}</td>
                  <td className="px-4 py-3 text-gray-600 whitespace-nowrap">{c.phone || '—'}</td>
                  <td className="px-4 py-3 text-center">
                    {c.rating ? (
                      <span className="bg-yellow-100 text-yellow-700 text-xs font-semibold px-2 py-0.5 rounded-full">
                        ⭐ {c.rating}
                      </span>
                    ) : '—'}
                  </td>
                  <td className="px-4 py-3">
                    {c.website ? (
                      <a href={c.website} target="_blank" rel="noopener noreferrer"
                        className="text-blue-500 hover:underline text-xs">
                        Visit ↗
                      </a>
                    ) : '—'}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}