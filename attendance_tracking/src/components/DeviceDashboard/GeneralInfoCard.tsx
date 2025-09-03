import React, { useState, useEffect } from 'react';
import DashboardCard from './DashboardCard';
import InfoRow from './InfoRow';
import { InfoIcon } from './Icons';

const GeneralInfoCard: React.FC<{className?: string}> = ({ className }) => {
    const [info, setInfo] = useState({
        browser: '...', os: '...', language: '...',
        online: true, cpuCores: '...', memory: '...',
        resolution: '...', availableResolution: '...', pixelRatio: '...'
    });
    const [battery, setBattery] = useState<{level: number | null, charging: boolean | null, status: string}>({
        level: null, charging: null, status: 'Checking...'
    });

    useEffect(() => {
        // --- Static Info ---
        const ua = navigator.userAgent;
        let browser = 'Unknown';
        if (ua.includes('Firefox')) browser = 'Firefox';
        else if (ua.includes('SamsungBrowser')) browser = 'Samsung Browser';
        else if (ua.includes('Opera') || ua.includes('OPR')) browser = 'Opera';
        else if (ua.includes('Edge') || ua.includes('Edg')) browser = 'Edge';
        else if (ua.includes('Chrome')) browser = 'Chrome';
        else if (ua.includes('Safari')) browser = 'Safari';

        let os = 'Unknown';
        if (ua.includes('Win')) os = 'Windows';
        else if (ua.includes('Mac')) os = 'macOS';
        else if (ua.includes('Linux')) os = 'Linux';
        else if (ua.includes('Android')) os = 'Android';
        else if (ua.includes('like Mac')) os = 'iOS';

        setInfo({
            browser, os,
            language: navigator.language,
            online: navigator.onLine,
            cpuCores: navigator.hardwareConcurrency?.toString() ?? 'N/A',
            memory: (navigator as any).deviceMemory ? `${(navigator as any).deviceMemory} GB` : 'N/A',
            resolution: `${window.screen.width}x${window.screen.height}`,
            availableResolution: `${window.screen.availWidth}x${window.screen.availHeight}`,
            pixelRatio: window.devicePixelRatio?.toString() ?? 'N/A',
        });
        
        // --- Dynamic Listeners ---
        const goOnline = () => setInfo(prev => ({ ...prev, online: true }));
        const goOffline = () => setInfo(prev => ({ ...prev, online: false }));
        window.addEventListener('online', goOnline);
        window.addEventListener('offline', goOffline);

        let batteryManager: any;
        const updateBattery = () => setBattery({
            level: batteryManager.level * 100,
            charging: batteryManager.charging,
            status: 'Active'
        });

        if ('getBattery' in navigator) {
            (navigator as any).getBattery().then((bm: any) => {
                batteryManager = bm;
                updateBattery();
                bm.addEventListener('chargingchange', updateBattery);
                bm.addEventListener('levelchange', updateBattery);
            });
        } else {
            setBattery(b => ({ ...b, status: 'Unsupported' }));
        }

        return () => {
            window.removeEventListener('online', goOnline);
            window.removeEventListener('offline', goOffline);
            if (batteryManager) {
                batteryManager.removeEventListener('chargingchange', updateBattery);
                batteryManager.removeEventListener('levelchange', updateBattery);
            }
        };
    }, []);

    return (
        <DashboardCard title="General & Hardware Info" icon={<InfoIcon />} className={className}>
            <div className="space-y-2">
                <h4 className="font-semibold text-gray-400 text-sm -mb-1">System</h4>
                <InfoRow label="Browser" value={info.browser} />
                <InfoRow label="OS" value={info.os} />
                <InfoRow label="Language" value={info.language} />
                <InfoRow label="Status" value={info.online ? 'Online' : 'Offline'} valueClassName={info.online ? 'text-green-400' : 'text-red-400'} />
            </div>
            <div className="space-y-2 border-t border-gray-700 pt-2 mt-2">
                <h4 className="font-semibold text-gray-400 text-sm -mb-1">Hardware</h4>
                <InfoRow label="CPU Cores" value={info.cpuCores} />
                <InfoRow label="Memory" value={info.memory} />
            </div>
             <div className="space-y-2 border-t border-gray-700 pt-2 mt-2">
                <h4 className="font-semibold text-gray-400 text-sm -mb-1">Display</h4>
                <InfoRow label="Resolution" value={info.resolution} />
                <InfoRow label="Available" value={info.availableResolution} />
                <InfoRow label="Pixel Ratio" value={info.pixelRatio} />
            </div>
             <div className="space-y-2 border-t border-gray-700 pt-2 mt-2">
                <h4 className="font-semibold text-gray-400 text-sm -mb-1">Battery</h4>
                {battery.status === 'Active' ? (
                    <>
                        <InfoRow label="Level" value={`${battery.level?.toFixed(0)}%`} />
                        <InfoRow label="Charging" value={battery.charging ? 'Yes' : 'No'} valueClassName={battery.charging ? 'text-green-400' : 'text-gray-300'} />
                    </>
                ) : <InfoRow label="Status" value={battery.status} valueClassName="text-yellow-400" />}
            </div>
        </DashboardCard>
    );
};

export default GeneralInfoCard;
