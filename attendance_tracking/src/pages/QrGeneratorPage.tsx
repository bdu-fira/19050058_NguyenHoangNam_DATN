import React, { useState, useEffect, useRef } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import { QR_STATIC_PREFIX, QR_UPDATE_INTERVAL_MS, QR_CODE_SIZE } from '../constants';

const QrGeneratorPage: React.FC = () => {
  const [qrData, setQrData] = useState<string>('');
  const [currentTime, setCurrentTime] = useState<string>('');
  const intervalIdRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const updateQrCode = () => {
      const now = new Date();
      // Ensure milliseconds are captured for high frequency updates
      const timestamp = `${now.toISOString().slice(0, -1)}${String(now.getMilliseconds()).padStart(3, '0')}Z`;
      const newQrData = `${QR_STATIC_PREFIX}${timestamp}`;
      setQrData(newQrData);
      setCurrentTime(timestamp);
    };

    updateQrCode(); // Initial call
    intervalIdRef.current = setInterval(updateQrCode, QR_UPDATE_INTERVAL_MS);

    return () => {
      if (intervalIdRef.current) {
        clearInterval(intervalIdRef.current);
      }
    };
  }, []);

  return (
    <div className="flex flex-col items-center justify-center p-4 space-y-6 md:space-y-8">
      <div className="text-center">
        <h1 className="text-3xl md:text-4xl font-bold text-sky-400 mb-2">đố hack được đó</h1>
        <p className="text-gray-400">Tốc độ {QR_UPDATE_INTERVAL_MS} mã 1 giây. không có xác thực</p>
        <p className="text-xs text-amber-400 mt-1 px-2">
          hack được thưởng 50k liên hệ SDT:09088301078
          ai không quét được thì bấm vào gương mặt rồi bỏ qua nha
        </p>
      </div>

      <div className="bg-white p-4 md:p-6 rounded-lg shadow-2xl transition-all duration-100 ease-in-out">
        {qrData ? (
          <QRCodeCanvas value={qrData} size={QR_CODE_SIZE} level="L" bgColor="#ffffff" fgColor="#000000" />
        ) : (
          <div 
            className="flex items-center justify-center bg-gray-200 animate-pulse"
            style={{ width: QR_CODE_SIZE, height: QR_CODE_SIZE }}
          >
            <p className="text-gray-600">Generating QR...</p>
          </div>
        )}
      </div>

      <div className="bg-gray-800 p-4 rounded-lg shadow-md w-full max-w-lg text-left">
        <h3 className="text-lg font-semibold text-sky-500 mb-2">Encode Details:</h3>
        <div className="space-y-1">
          <p className="text-sm text-gray-400">
            <span className="font-medium">Static Prefix:</span> 
            <span className="font-mono text-gray-300 ml-2">{QR_STATIC_PREFIX}</span>
          </p>
          <p className="text-sm text-gray-400">
            <span className="font-medium">Current Timestamp:</span>
            <span className="font-mono text-teal-400 ml-2 break-all">{currentTime}</span>
          </p>
          <p className="text-sm text-gray-400 pt-2">
            <span className="font-medium">Full Data (updates rapidly):</span>
            <span className="block font-mono text-xs text-gray-500 break-all mt-1">{qrData}</span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default QrGeneratorPage;