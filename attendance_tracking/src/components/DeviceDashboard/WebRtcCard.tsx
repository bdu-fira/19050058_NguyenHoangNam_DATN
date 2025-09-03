import React, { useState, useEffect, useRef } from 'react';
import DashboardCard from './DashboardCard';
import InfoRow from './InfoRow';
import ActionButton from './ActionButton';
import { WebRtcIcon } from './Icons';

// Allow TypeScript to recognize the PeerJS global variable from the script tag
declare var Peer: any;

const WebRtcCard: React.FC<{className?: string}> = ({ className }) => {
    const [peerId, setPeerId] = useState('');
    const [remoteId, setRemoteId] = useState('');
    const [connections, setConnections] = useState<any>({});
    const peerRef = useRef<any>(null);

    useEffect(() => {
        if (typeof Peer === 'undefined') {
            setPeerId('PeerJS not loaded');
            return;
        }
        const peer = new Peer();
        peerRef.current = peer;
        peer.on('open', id => setPeerId(id));
        peer.on('connection', conn => {
            setupConnection(conn);
            conn.on('open', () => conn.send({ type: 'network', data: 'Hello from your new peer!' }));
        });
        return () => peer.destroy();
    }, []);

    const setupConnection = (conn: any) => {
        conn.on('data', (data: any) => {
            setConnections((prev: any) => ({ ...prev, [conn.peer]: { ...prev[conn.peer], data: JSON.stringify(data) }}));
        });
        conn.on('close', () => {
            setConnections((prev: any) => {
                const newConns = { ...prev };
                delete newConns[conn.peer];
                return newConns;
            });
        });
        setConnections((prev: any) => ({ ...prev, [conn.peer]: { conn, data: null }}));
    };

    const connectToPeer = () => {
        if (!remoteId || !peerRef.current) return;
        const conn = peerRef.current.connect(remoteId);
        setupConnection(conn);
    };

    return (
        <DashboardCard title="WebRTC P2P" icon={<WebRtcIcon />} className={className}>
             <div className="flex items-center gap-2">
                <InfoRow label="Your Peer ID" value={peerId || 'Initializing...'} />
                <ActionButton onClick={() => navigator.clipboard.writeText(peerId)} className="bg-gray-600 hover:bg-gray-500 text-white text-xs p-1.5">Copy</ActionButton>
            </div>
            <div className="flex gap-2 items-center pt-2 border-t border-gray-700">
                <input type="text" value={remoteId} onChange={e => setRemoteId(e.target.value)} placeholder="Remote Peer ID" className="flex-grow bg-gray-700 p-2 rounded-md text-sm w-full" />
                <ActionButton onClick={connectToPeer} className="bg-green-600 hover:bg-green-700 text-white">Connect</ActionButton>
            </div>
            <div className="flex-grow mt-2 border-t border-gray-700 pt-2">
                 <h4 className="font-semibold text-gray-400 text-sm mb-1">Connected Peers ({Object.keys(connections).length})</h4>
                 <div className="max-h-40 overflow-auto space-y-2">
                    {Object.keys(connections).length === 0 ? <p className="text-gray-500 text-sm">No active connections.</p> :
                     Object.entries(connections).map(([id, connObj]: [string, any]) => (
                        <div key={id} className="bg-gray-900 p-2 rounded-md text-xs">
                           <div className="flex justify-between items-center">
                                <p className="font-mono font-bold text-sky-300">{id}</p>
                                <button onClick={() => connObj.conn.close()} className="text-red-400 hover:text-red-300 text-xs">Disconnect</button>
                           </div>
                           <p className="font-mono text-gray-400 mt-1 break-all">Data: {connObj.data || 'N/A'}</p>
                        </div>
                    ))}
                 </div>
            </div>
        </DashboardCard>
    );
};

export default WebRtcCard;