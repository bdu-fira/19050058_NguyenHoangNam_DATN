import React, { useState, useRef } from 'react';
import DashboardCard from './DashboardCard';
import InfoRow from './InfoRow';
import ActionButton from './ActionButton';
import StatusBadge from './StatusBadge';
import { BluetoothIcon } from './Icons';

const BluetoothCard: React.FC<{className?: string}> = ({ className }) => {
    const [status, setStatus] = useState('Disconnected');
    const [device, setDevice] = useState<any>(null);
    const [services, setServices] = useState<string[]>([]);
    const serverRef = useRef<any>(null);

    const scanBle = async () => {
        if (!(navigator as any).bluetooth) {
            setStatus('Web Bluetooth not supported.');
            return;
        }
        try {
            setStatus('Scanning...');
            const bleDevice = await (navigator as any).bluetooth.requestDevice({ acceptAllDevices: true, optionalServices: [] });
            setDevice(bleDevice);
            setStatus('Connecting...');
            bleDevice.addEventListener('gattserverdisconnected', () => {
                setStatus('Disconnected');
                setDevice(null);
                setServices([]);
                serverRef.current = null;
            });
            serverRef.current = await bleDevice.gatt.connect();
            setStatus('Connected');
            const primaryServices = await serverRef.current.getPrimaryServices();
            setServices(primaryServices.map((s: any) => s.uuid));
        } catch (error: any) {
            setStatus(error.name === 'NotFoundError' ? 'Scan Cancelled' : `Error: ${error.message}`);
        }
    };
    
    const disconnectBle = () => {
        serverRef.current?.disconnect();
    };

    return (
        <DashboardCard title="Web Bluetooth (BLE)" icon={<BluetoothIcon />} className={className}>
            <StatusBadge status={status === 'Connected' ? 'success' : 'info'}>{status}</StatusBadge>
            {device && (
                <>
                    <InfoRow label="Name" value={device.name || 'Unnamed'} />
                    <InfoRow label="ID" value={device.id} valueClassName="text-xs" />
                </>
            )}
            {services.length > 0 && (
                <div className="border-t border-gray-700 pt-2 mt-2">
                    <h4 className="font-semibold text-gray-400 text-sm">Services (UUIDs)</h4>
                    <div className="text-xs font-mono max-h-32 overflow-y-auto bg-gray-900 p-2 rounded">
                        {services.map(s => <div key={s}>{s}</div>)}
                    </div>
                </div>
            )}
            {!device ? 
                <ActionButton onClick={scanBle} className="mt-auto bg-sky-600 hover:bg-sky-700 text-white">Scan for Devices</ActionButton> :
                <ActionButton onClick={disconnectBle} className="mt-auto bg-red-600 hover:bg-red-700 text-white">Disconnect</ActionButton>
            }
        </DashboardCard>
    );
};

export default BluetoothCard;