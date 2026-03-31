'use client';
import { useState } from 'react';

const US_STATES = [
  'Alabama', 'Alaska', 'Arizona', 'Arkansas', 'California', 'Colorado',
  'Connecticut', 'Delaware', 'Florida', 'Georgia', 'Hawaii', 'Idaho',
  'Illinois', 'Indiana', 'Iowa', 'Kansas', 'Kentucky', 'Louisiana',
  'Maine', 'Maryland', 'Massachusetts', 'Michigan', 'Minnesota',
  'Mississippi', 'Missouri', 'Montana', 'Nebraska', 'Nevada',
  'New Hampshire', 'New Jersey', 'New Mexico', 'New York',
  'North Carolina', 'North Dakota', 'Ohio', 'Oklahoma', 'Oregon',
  'Pennsylvania', 'Rhode Island', 'South Carolina', 'South Dakota',
  'Tennessee', 'Texas', 'Utah', 'Vermont', 'Virginia', 'Washington',
  'West Virginia', 'Wisconsin', 'Wyoming'
];

export default function LocationForm({ onScrape, loading }) {
  const [state, setState]   = useState('');
  const [city, setCity]     = useState('');
  const [error, setError]   = useState('');

  const handleSubmit = () => {
    if (!state) {
      setError('Please select a state.');
      return;
    }
    setError('');
    onScrape({ country: 'USA', state, city });
  };

  return (
    <div className="bg-white rounded-2xl shadow-md p-6 w-full max-w-2xl mx-auto">
      
      {/* Header */}
      <h2 className="text-xl font-bold text-gray-800 mb-1">
        📍 Where do you want to scrape?
      </h2>
      <p className="text-sm text-gray-500 mb-5">
        Country is set to <span className="font-semibold text-blue-600">USA</span> by default.
        Select a state and optionally a city/county.
      </p>

      {/* Country (locked) */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-600 mb-1">
          Country
        </label>
        <input
          type="text"
          value="🇺🇸 United States of America"
          disabled
          className="w-full px-4 py-2 rounded-lg border border-gray-200 bg-gray-100 text-gray-500 cursor-not-allowed"
        />
      </div>

      {/* State Dropdown */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-600 mb-1">
          State <span className="text-red-500">*</span>
        </label>
        <select
          value={state}
          onChange={e => { setState(e.target.value); setError(''); }}
          className="w-full px-4 py-2 rounded-lg border border-gray-300 bg-white text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">-- Select a State --</option>
          {US_STATES.map(s => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
      </div>

      {/* City / County Input */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-600 mb-1">
          City / County{' '}
          <span className="text-gray-400 font-normal">(optional)</span>
        </label>
        <input
          type="text"
          placeholder="e.g. Los Angeles, Orange County..."
          value={city}
          onChange={e => setCity(e.target.value)}
          className="w-full px-4 py-2 rounded-lg border border-gray-300 text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* Submit Button */}
      <button
        onClick={handleSubmit}
        disabled={loading}
        className={`w-full py-3 rounded-xl font-semibold text-white transition-all duration-200
          ${loading
            ? 'bg-blue-300 cursor-not-allowed'
            : 'bg-blue-600 hover:bg-blue-700 active:scale-95'
          }`}
      >
        {loading ? (
          <span className="flex items-center justify-center gap-2">
            <svg className="animate-spin h-5 w-5 text-white" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
            </svg>
            Scraping... please wait
          </span>
        ) : (
          '🔍 Start Scraping'
        )}
      </button>

    </div>
  );
}