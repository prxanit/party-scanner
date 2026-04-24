'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

interface CodesData {
  [key: string]: boolean;
}

export default function AttendeesPage() {
  const [codes, setCodes] = useState<CodesData>({});
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'scanned' | 'pending'>('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Function to extract attendee number from code (remove prefix "12" and suffix "21")
  const getAttendeeNumber = (code: string) => {
    if (code.startsWith('12') && code.endsWith('21') && code.length >= 6) {
      return code.slice(2, -2); // Remove first 2 and last 2 characters
    }
    return code; // Fallback to original code if format is unexpected
  };

  useEffect(() => {
    loadCodes();
    // Refresh every 5 seconds
    const interval = setInterval(loadCodes, 5000);
    return () => clearInterval(interval);
  }, []);

  const loadCodes = async () => {
    try {
      const response = await fetch('/api/codes');
      const data = await response.json();
      setCodes(data.codes);
      setLoading(false);
    } catch (err) {
      console.error("Error loading codes:", err);
      setLoading(false);
    }
  };

  const filteredCodes = Object.entries(codes).filter(([code, scanned]) => {
    const attendeeNumber = getAttendeeNumber(code);
    const matchesSearch = code.includes(searchTerm) || attendeeNumber.includes(searchTerm);
    const matchesFilter =
      filter === 'all' ? true :
      filter === 'scanned' ? scanned :
      !scanned;
    return matchesSearch && matchesFilter;
  });

  const stats = {
    total: Object.keys(codes).length,
    scanned: Object.values(codes).filter(v => v).length,
    pending: Object.values(codes).filter(v => !v).length,
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black p-4 pb-20">
      <div className="max-w-md mx-auto">
        <div className="flex items-center justify-between mb-6 pt-4">
          <Link href="/" className="text-white">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </Link>
          <h1 className="text-2xl font-bold text-white">Attendees</h1>
          <button onClick={loadCodes} className="text-white">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          <div className="bg-gray-800 rounded-lg p-4 text-center">
            <div className="text-3xl font-bold text-white">{stats.total}</div>
            <div className="text-sm text-gray-400">Total</div>
          </div>
          <div className="bg-white rounded-lg p-4 text-center border border-gray-300">
            <div className="text-3xl font-bold text-black">{stats.scanned}</div>
            <div className="text-sm text-gray-600">Checked In</div>
          </div>
          <div className="bg-gray-700 rounded-lg p-4 text-center border border-gray-500">
            <div className="text-3xl font-bold text-white">{stats.pending}</div>
            <div className="text-sm text-gray-300">Pending</div>
          </div>
        </div>

        {/* Search Bar */}
        <div className="mb-4">
          <input
            type="text"
            placeholder="Search code..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-gray-800 border border-gray-600 rounded-lg px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-white"
          />
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 mb-4">
          <button
            onClick={() => setFilter('all')}
            className={`flex-1 py-2 rounded-lg font-semibold transition ${
              filter === 'all'
                ? 'bg-white text-black'
                : 'bg-gray-800 text-white hover:bg-gray-700'
            }`}
          >
            All
          </button>
          <button
            onClick={() => setFilter('scanned')}
            className={`flex-1 py-2 rounded-lg font-semibold transition ${
              filter === 'scanned'
                ? 'bg-white text-black border-2 border-gray-300'
                : 'bg-gray-800 text-white hover:bg-gray-700'
            }`}
          >
            Checked In
          </button>
          <button
            onClick={() => setFilter('pending')}
            className={`flex-1 py-2 rounded-lg font-semibold transition ${
              filter === 'pending'
                ? 'bg-gray-600 text-white border-2 border-gray-400'
                : 'bg-gray-800 text-white hover:bg-gray-700'
            }`}
          >
            Pending
          </button>
        </div>

        {/* Attendee List */}
        <div className="space-y-2">
          {filteredCodes.length === 0 ? (
            <div className="bg-gray-800 rounded-lg p-8 text-center">
              <p className="text-gray-400">No attendees found</p>
            </div>
          ) : (
            filteredCodes.map(([code, scanned]) => (
              <div
                key={code}
                className={`bg-gray-800 rounded-lg p-4 flex items-center justify-between ${
                  scanned ? 'border-l-4 border-white' : 'border-l-4 border-gray-500'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-3 h-3 rounded-full ${scanned ? 'bg-white' : 'bg-gray-500'}`}></div>
                  <div>
                    <div className="text-white font-semibold text-lg">Attendee {getAttendeeNumber(code)}</div>
                    <div className={`text-sm ${scanned ? 'text-gray-300' : 'text-gray-400'}`}>
                      {scanned ? 'Checked In' : 'Pending'}
                    </div>
                  </div>
                </div>
                {scanned ? (
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                ) : (
                  <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
