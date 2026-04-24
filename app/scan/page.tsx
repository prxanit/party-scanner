'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { Html5Qrcode } from 'html5-qrcode';

export default function ScanPage() {
  const [scanning, setScanning] = useState(false);
  const [scannedCode, setScannedCode] = useState<string | null>(null);
  const [codeStatus, setCodeStatus] = useState<'valid' | 'invalid' | 'already-scanned' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const [camerasAvailable, setCamerasAvailable] = useState(true);

  // Function to extract attendee number from code (remove prefix "12" and suffix "21")
  const getAttendeeNumber = (code: string) => {
    if (code.startsWith('12') && code.endsWith('21') && code.length >= 6) {
      return code.slice(2, -2); // Remove first 2 and last 2 characters
    }
    return code; // Fallback to original code if format is unexpected
  };

  const startScanning = async () => {
    try {
      setError(null);
      setScannedCode(null);
      setCodeStatus(null);

      const html5QrCode = new Html5Qrcode("reader");
      scannerRef.current = html5QrCode;

      // Set scanning to true FIRST so the element is visible
      setScanning(true);

      const config = {
        fps: 10,
        qrbox: { width: 250, height: 250 },
        aspectRatio: 1.0
      };

      await html5QrCode.start(
        { facingMode: "environment" },
        config,
        async (decodedText) => {
          // Stop scanning immediately after successful scan
          await stopScanning();
          await handleScan(decodedText);
        },
        (errorMessage) => {
          // Ignore scanning errors (they happen continuously while scanning)
        }
      );

    } catch (err) {
      console.error("Error starting scanner:", err);
      setError("Unable to access camera. Please allow camera permissions.");
      setCamerasAvailable(false);
      setScanning(false);
      scannerRef.current = null;
    }
  };

  const stopScanning = async () => {
    if (scannerRef.current) {
      try {
        // Check if scanner is actually running before stopping
        const state = await scannerRef.current.getState();
        if (state === 2) { // 2 = SCANNING state
          await scannerRef.current.stop();
          scannerRef.current.clear();
        }
      } catch (err) {
        console.error("Error stopping scanner:", err);
        // Ignore error if scanner is not running
      }
      scannerRef.current = null;
    }
    setScanning(false);
  };

  const handleScan = async (code: string) => {
    try {
      const response = await fetch('/api/codes');
      const data = await response.json();

      if (data.codes[code] !== undefined) {
        if (data.codes[code] === true) {
          setCodeStatus('already-scanned');
        } else {
          setCodeStatus('valid');
        }
        setScannedCode(code);
      } else {
        setCodeStatus('invalid');
        setScannedCode(code);
      }
    } catch (err) {
      console.error("Error checking code:", err);
      setError("Error checking code status");
    }
  };

  const confirmScan = async () => {
    if (!scannedCode || codeStatus !== 'valid') return;

    setConfirming(true);
    try {
      const response = await fetch('/api/update-code', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ code: scannedCode }),
      });

      if (response.ok) {
        setCodeStatus('already-scanned');
        setTimeout(() => {
          resetScanner();
        }, 2000);
      } else {
        setError("Failed to update code");
      }
    } catch (err) {
      console.error("Error updating code:", err);
      setError("Error updating code");
    } finally {
      setConfirming(false);
    }
  };

  const resetScanner = () => {
    setScannedCode(null);
    setCodeStatus(null);
    setError(null);
  };

  useEffect(() => {
    return () => {
      // Always try to stop the scanner on unmount
      if (scannerRef.current) {
        scannerRef.current.stop().catch(console.error);
      }
    };
  }, []); // Remove scanning dependency to ensure cleanup always runs

  return (
    <div className="min-h-screen bg-black p-4">
      <div className="max-w-md mx-auto">
        <div className="flex items-center justify-between mb-6 pt-4">
          <Link href="/" className="text-white">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </Link>
          <h1 className="text-2xl font-bold text-white">Scan QR Code</h1>
          <div className="w-8"></div>
        </div>

        <div className="bg-gray-900 rounded-lg p-6 shadow">
          {/* Scanner element - always in DOM for html5-qrcode library */}
          <div id="reader" className={`w-full rounded-lg overflow-hidden mb-4 ${scanning ? 'block' : 'hidden'}`} style={{ minHeight: '300px' }}></div>

          {!scanning && !scannedCode && (
            <div className="text-center space-y-6">
              <div className="bg-gray-800 rounded-lg p-8">
                <svg className="w-32 h-32 mx-auto text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
                </svg>
              </div>
              <button
                onClick={startScanning}
                className="w-full bg-white text-black font-semibold py-4 px-6 rounded-lg shadow hover:bg-gray-200 transition"
              >
                Start Camera
              </button>
              {error && (
                <div className="bg-gray-800 border border-gray-600 text-gray-300 rounded-lg p-4">
                  {error}
                </div>
              )}
            </div>
          )}

          {scanning && (
            <div className="space-y-4">
              <button
                onClick={stopScanning}
                className="w-full bg-gray-700 text-white font-semibold py-3 px-6 rounded-lg shadow hover:bg-gray-600 transition"
              >
                Stop Scanning
              </button>
            </div>
          )}

          {scannedCode && codeStatus && (
            <div className="space-y-4">
              {codeStatus === 'valid' && (
                <div className="bg-white border-2 border-gray-300 rounded-lg p-6 text-center">
                  <svg className="w-16 h-16 mx-auto text-black mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <h2 className="text-2xl font-bold text-black mb-2">Valid Code</h2>
                  <p className="text-black text-lg mb-1">Attendee {scannedCode ? getAttendeeNumber(scannedCode) : ''}</p>
                  <p className="text-gray-600">Ready to check in</p>
                </div>
              )}

              {codeStatus === 'already-scanned' && (
                <div className="bg-gray-700 border-2 border-gray-500 rounded-lg p-6 text-center">
                  <svg className="w-16 h-16 mx-auto text-gray-300 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                  <h2 className="text-2xl font-bold text-white mb-2">Already Scanned</h2>
                  <p className="text-white text-lg mb-1">Attendee {scannedCode ? getAttendeeNumber(scannedCode) : ''}</p>
                  <p className="text-gray-300">This attendee has already checked in</p>
                </div>
              )}

              {codeStatus === 'invalid' && (
                <div className="bg-gray-800 border-2 border-gray-600 rounded-lg p-6 text-center">
                  <svg className="w-16 h-16 mx-auto text-gray-400 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <h2 className="text-2xl font-bold text-white mb-2">Invalid Code</h2>
                  <p className="text-white text-lg mb-1">Attendee {scannedCode ? getAttendeeNumber(scannedCode) : ''}</p>
                  <p className="text-gray-400">This code is not registered</p>
                </div>
              )}

              <div className="flex gap-3">
                {codeStatus === 'valid' && (
                  <button
                    onClick={confirmScan}
                    disabled={confirming}
                    className="flex-1 bg-white text-black font-semibold py-4 px-6 rounded-lg shadow hover:bg-gray-200 disabled:bg-gray-400 transition"
                  >
                    {confirming ? 'Confirming...' : 'Confirm Check-in'}
                  </button>
                )}
                <button
                  onClick={resetScanner}
                  className="flex-1 bg-gray-700 text-white font-semibold py-4 px-6 rounded-lg shadow hover:bg-gray-600 transition"
                >
                  Scan Another
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
