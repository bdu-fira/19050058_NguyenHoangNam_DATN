import React, { useState, useEffect, useRef, useCallback } from 'react';
import { SCANNER_ELEMENT_ID, MAX_HISTORY_ITEMS } from '../constants';
import { ScannedItem } from '../types';

declare var Html5Qrcode: any;

const QrScannerPage: React.FC = () => {
  const [scannedHistory, setScannedHistory] = useState<ScannedItem[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isScannerActive, setIsScannerActive] = useState<boolean>(false);

  const html5QrCodeRef = useRef<any | null>(null);
  const operationLockRef = useRef<boolean>(false);

  // Initialize the scanner instance once on mount
  useEffect(() => {
    if (typeof Html5Qrcode !== 'undefined' && !html5QrCodeRef.current) {
      try {
        // verbose: false prevents the library from logging success/error messages to console
        html5QrCodeRef.current = new Html5Qrcode(SCANNER_ELEMENT_ID, { verbose: false });
      } catch (e) {
        console.error("Failed to construct Html5Qrcode", e);
        setErrorMessage("QR scanner component failed to initialize.");
      }
    } else if (typeof Html5Qrcode === 'undefined'){
      setErrorMessage("QR scanner library failed to load. Check your internet connection.");
    }

    // Cleanup function on component unmount
    return () => {
      if (html5QrCodeRef.current && html5QrCodeRef.current.isScanning) {
        html5QrCodeRef.current.stop().catch((err: any) => {
          // This can fail if the component is unmounted, which is fine.
          // Silently ignore the error to avoid console noise.
        });
      }
    };
  }, []); // Empty array ensures this runs only on mount and unmount

  const qrCodeSuccessCallback = useCallback((decodedText: string) => {
    setScannedHistory(prevHistory => {
      const newItem: ScannedItem = {
        id: `${new Date().getTime()}-${Math.random().toString(36).substring(2, 9)}`,
        data: decodedText,
        timestamp: new Date().toLocaleString(),
      };
      const updatedHistory = [newItem, ...prevHistory];
      return updatedHistory.length > MAX_HISTORY_ITEMS ? updatedHistory.slice(0, MAX_HISTORY_ITEMS) : updatedHistory;
    });
  }, []);

  const qrCodeErrorCallback = useCallback((error: any) => {
    // This callback is called frequently, we usually don't need to show an error for "QR code not found".
    // We can log more severe errors if needed.
    if (typeof error === 'string' && !error.toLowerCase().includes("notfoundexception")) {
        // console.warn(`QR scan error: ${error}`); // This can be noisy
    }
  }, []);

  const handleStartScanner = async () => {
    if (operationLockRef.current || isScannerActive) return;
    if (!html5QrCodeRef.current) {
        setErrorMessage("Scanner not initialized. Please refresh the page.");
        return;
    }
    
    operationLockRef.current = true;
    setErrorMessage(null);

    try {
      const cameras = await Html5Qrcode.getCameras();
      if (!cameras || cameras.length === 0) {
        throw new Error("No cameras found.");
      }

      // Prefer back camera
      const cameraId = cameras.find((camera: any) => camera.label.toLowerCase().includes('back'))?.id || cameras[0].id;

      await html5QrCodeRef.current.start(
        cameraId,
        {
          fps: 10,
          qrbox: (viewfinderWidth: number, viewfinderHeight: number) => {
            const minEdge = Math.min(viewfinderWidth, viewfinderHeight);
            return { width: Math.floor(minEdge * 0.7), height: Math.floor(minEdge * 0.7) };
          },
        },
        qrCodeSuccessCallback,
        qrCodeErrorCallback
      );
      setIsScannerActive(true);
    } catch (err: any) {
        console.error("Error starting scanner:", err);
        let friendlyMessage = `Failed to start scanner.`;
        if (err.name === "NotAllowedError" || (err.message && err.message.toLowerCase().includes("permission denied"))) friendlyMessage = "Camera permission was denied. Please grant access and try again.";
        else if (err.name === "NotFoundError" || (err.message && err.message.toLowerCase().includes("requested device not found"))) friendlyMessage = "No camera found or the selected camera is unavailable.";
        else if (err.message && err.message.toLowerCase().includes("could not start video source")) friendlyMessage = "Could not start camera. It might be in use by another application.";
        else if (err.message) friendlyMessage = `Error: ${err.message}`;
        setErrorMessage(friendlyMessage);
        setIsScannerActive(false);
    } finally {
        operationLockRef.current = false;
    }
  };
  
  const handleStopScanner = async () => {
      if (operationLockRef.current || !isScannerActive) return;
      if (!html5QrCodeRef.current) {
         setErrorMessage("Scanner not initialized.");
         return;
      }

      operationLockRef.current = true;
      try {
          await html5QrCodeRef.current.stop();
          setIsScannerActive(false);
      } catch (err) {
          console.error("Error stopping scanner:", err);
          setErrorMessage("Failed to stop the scanner properly.");
      } finally {
          operationLockRef.current = false;
      }
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6 md:gap-8 p-1 md:p-4">
      <div className="lg:w-1/2 flex flex-col items-center space-y-4">
        <h1 className="text-3xl md:text-4xl font-bold text-sky-400">QR Code Scanner</h1>
        <div className="w-full max-w-md aspect-square bg-gray-800 rounded-lg shadow-2xl overflow-hidden relative">
          <div id={SCANNER_ELEMENT_ID} className="w-full h-full" />
          
          {!isScannerActive && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-800 bg-opacity-90 p-4 space-y-4">
                {errorMessage ? (
                    <p className="text-center text-red-400">{errorMessage}</p>
                ) : (
                    <p className="text-gray-300 text-lg text-center">Camera is off.</p>
                )}
                <button
                    onClick={handleStartScanner}
                    className="px-6 py-2 bg-sky-500 hover:bg-sky-600 text-white font-semibold rounded-lg shadow-md transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-sky-400 focus:ring-opacity-75 disabled:opacity-50"
                    disabled={operationLockRef.current}
                    aria-label="Start QR Code Scanner"
                >
                    {errorMessage ? 'Try Again' : 'Start Scanning'}
                </button>
            </div>
          )}

          {isScannerActive && (
             <button
                onClick={handleStopScanner}
                className="absolute bottom-4 left-1/2 -translate-x-1/2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg shadow-md transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-red-400 focus:ring-opacity-75 disabled:opacity-50"
                disabled={operationLockRef.current}
                aria-label="Stop QR Code Scanner"
            >
                Stop Scanner
            </button>
          )}
        </div>
      </div>

      <div className="lg:w-1/2 flex flex-col mt-6 lg:mt-0">
        <h2 className="text-2xl md:text-3xl font-semibold text-sky-500 mb-3">Scan History ({scannedHistory.length})</h2>
        <div className="bg-gray-800 p-3 md:p-4 rounded-lg shadow-inner flex-grow h-96 max-h-[calc(100vh-20rem)] overflow-y-auto space-y-3">
            {scannedHistory.length > 0 ? (
                scannedHistory.map((item) => (
                    <div key={item.id} className="bg-gray-700 p-3 rounded-md shadow hover:bg-gray-600 transition-colors duration-150">
                        <p className="text-xs text-teal-400 font-mono mb-1">{item.timestamp}</p>
                        <p className="text-sm text-gray-200 break-all">{item.data}</p>
                    </div>
                ))
            ) : (
                <div className="flex-grow flex items-center justify-center h-full">
                    <p className="text-gray-500 text-center">
                        {isScannerActive ? "Point your camera at a QR code." : "Scanner is idle. Start scanning to see history."}
                    </p>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default QrScannerPage;