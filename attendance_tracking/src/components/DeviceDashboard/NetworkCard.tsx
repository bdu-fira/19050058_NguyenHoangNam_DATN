import React, { useState, useCallback, useEffect } from 'react';
import DashboardCard from './DashboardCard';
import InfoRow from './InfoRow';
import ActionButton from './ActionButton';
import { WifiIcon } from './Icons';

const NetworkCard: React.FC<{ className?: string }> = ({ className }) => {
    const [networkInfo, setNetworkInfo] = useState<any>(null);
    const [ipInfo, setIpInfo] = useState<{ public: string, local: string }>({ public: '...', local: '...' });
    const [loading, setLoading] = useState(false);

    const getIpInfo = useCallback(async () => {
        setLoading(true);
        setIpInfo({ public: '...', local: '...' });
        // Get Public IP
        try {
            const response = await fetch('https://api.ipify.org?format=json');
            const data = await response.json();
            setIpInfo(prev => ({ ...prev, public: data.ip }));
        } catch (e) {
            setIpInfo(prev => ({ ...prev, public: 'Error' }));
        }

        // Get Local IP via WebRTC
        try {
            const pc = new RTCPeerConnection({ iceServers: [] });
            pc.createDataChannel('');
            pc.createOffer().then(offer => pc.setLocalDescription(offer));
            pc.onicecandidate = (event) => {
                if (event.candidate && event.candidate.candidate) {
                    const localIP = /(192\.168\.[0-9]{1,3}\.[0-9]{1,3}|[a-f0-9:]{5,})/.exec(event.candidate.candidate)?.[0];
                    if (localIP) {
                        setIpInfo(prev => ({ ...prev, local: localIP }));
                        pc.close();
                    }
                }
            };
            setTimeout(() => { // Timeout if no candidate found
                if (pc.iceGatheringState !== 'complete') {
                    setIpInfo(prev => ({ ...prev, local: prev.local === '...' ? 'Not Found' : prev.local }));
                }
                 pc.close();
            }, 1000);
        } catch (e) {
            setIpInfo(prev => ({ ...prev, local: 'Unsupported' }));
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        const connection = (navigator as any).connection;
        const updateConnection = () => {
            if (connection) {
                setNetworkInfo({
                    type: connection.type,
                    effectiveType: connection.effectiveType,
                    downlink: connection.downlink,
                    rtt: connection.rtt,
                });
            }
        };
        updateConnection();
        getIpInfo();
        connection?.addEventListener('change', updateConnection);
        return () => connection?.removeEventListener('change', updateConnection);
    }, [getIpInfo]);

    return (
        <DashboardCard title="Network Information" icon={<WifiIcon />} className={className}>
            {networkInfo ? (
                <>
                    <InfoRow label="Type" value={networkInfo.type} />
                    <InfoRow label="Effective Type" value={networkInfo.effectiveType} />
                    <InfoRow label="Downlink (Mbps)" value={networkInfo.downlink} />
                    <InfoRow label="RTT (ms)" value={networkInfo.rtt} />
                </>
            ) : <InfoRow label="Network API" value="Unsupported" />}
            <InfoRow label="Public IP" value={ipInfo.public} />
            <InfoRow label="Local IP" value={ipInfo.local} />
            <ActionButton onClick={getIpInfo} disabled={loading} className="mt-auto bg-sky-600 hover:bg-sky-700 text-white">
                {loading ? 'Refreshing...' : 'Refresh IPs'}
            </ActionButton>
        </DashboardCard>
    );
};

export default NetworkCard;