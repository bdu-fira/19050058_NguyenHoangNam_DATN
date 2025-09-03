import React from 'react';

import GeneralInfoCard from '../components/DeviceDashboard/GeneralInfoCard';
import NetworkCard from '../components/DeviceDashboard/NetworkCard';
import SensorsCard from '../components/DeviceDashboard/SensorsCard';
import NfcCard from '../components/DeviceDashboard/NfcCard';
import BluetoothCard from '../components/DeviceDashboard/BluetoothCard';
import WebRtcCard from '../components/DeviceDashboard/WebRtcCard';
import MediaCard from '../components/DeviceDashboard/MediaCard';

const DeviceDashboardPage: React.FC = () => {
    return (
        <div className="container mx-auto p-2 md:p-0">
            <h1 className="text-3xl md:text-4xl font-bold text-sky-400 mb-6">Device & Browser Diagnostic Tools</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-6">
                <GeneralInfoCard className="lg:col-span-8" />
                <NetworkCard className="lg:col-span-4" />
                <SensorsCard className="md:col-span-2 lg:col-span-12" />
                <NfcCard className="lg:col-span-4" />
                <BluetoothCard className="lg:col-span-4" />
                <WebRtcCard className="lg:col-span-4" />
                <MediaCard className="md:col-span-2 lg:col-span-12" />
            </div>
        </div>
    );
};

export default DeviceDashboardPage;