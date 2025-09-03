import React, { useState, useRef } from 'react';
import DashboardCard from './DashboardCard';
import ActionButton from './ActionButton';
import StatusBadge from './StatusBadge';
import { NfcIcon } from './Icons';

const NfcCard: React.FC<{className?: string}> = ({ className }) => {
    const [status, setStatus] = useState('Idle');
    const [nfcData, setNfcData] = useState<any[]>([]);
    const nfcReaderRef = useRef<any>(null);

    const scanNfc = async () => {
        if (!('NDEFReader' in window)) {
            setStatus('Web NFC API is not supported on this browser.');
            return;
        }
        try {
            if (!nfcReaderRef.current) {
                nfcReaderRef.current = new (window as any).NDEFReader();
            }
            setStatus('Scanning... Please tap an NFC tag.');
            await nfcReaderRef.current.scan();
            nfcReaderRef.current.onreading = (event: any) => {
                setStatus('Scan Successful!');
                const newRecords = event.message.records.map((record: any) => {
                    let data = 'N/A';
                    if (record.recordType === "text") {
                        const textDecoder = new TextDecoder(record.encoding);
                        data = textDecoder.decode(record.data);
                    } else if (record.recordType === "url") {
                        const textDecoder = new TextDecoder();
                        data = textDecoder.decode(record.data);
                    }
                    return { type: record.recordType, media: record.mediaType, data };
                });
                setNfcData(newRecords);
            };
             nfcReaderRef.current.onreadingerror = () => {
                setStatus('Error reading tag. Please try again.');
            };
        } catch (error: any) {
            setStatus(`Error: ${error.message}`);
        }
    };

    return (
        <DashboardCard title="Web NFC" icon={<NfcIcon />} className={className}>
             <StatusBadge status={status.includes('Error') || status.includes('not supported') ? 'error' : 'info'}>{status}</StatusBadge>
             {nfcData.length > 0 && (
                <div className="bg-gray-900 p-2 rounded-md mt-2 text-xs font-mono max-h-48 overflow-auto">
                    {nfcData.map((d, i) => <pre key={i}>{JSON.stringify(d, null, 2)}</pre>)}
                </div>
             )}
             <ActionButton onClick={scanNfc} className="mt-auto bg-sky-600 hover:bg-sky-700 text-white">Scan NFC Tag</ActionButton>
        </DashboardCard>
    );
};

export default NfcCard;