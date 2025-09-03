import React, { useState, useEffect } from 'react';
import DashboardCard from './DashboardCard';
import InfoRow from './InfoRow';
import { LocationIcon } from './Icons';

const SensorsCard: React.FC<{ className?: string }> = ({ className }) => {
    const [location, setLocation] = useState<any>({ status: 'Idle' });
    const [accel, setAccel] = useState<any>({ x: null, y: null, z: null, status: 'Checking...' });
    const [gyro, setGyro] = useState<any>({ x: null, y: null, z: null, status: 'Checking...' });
    const [magneto, setMagneto] = useState<any>({ x: null, y: null, z: null, status: 'Checking...' });

    useEffect(() => {
        // Geolocation
        const geoId = navigator.geolocation?.watchPosition(
            pos => setLocation({ status: 'Active', ...pos.coords }),
            err => setLocation({ status: err.code === 1 ? 'Permission Denied' : 'Error' })
        );

        // Generic Sensors
        const startSensor = (name: string, setState: Function) => {
            try {
                const SensorClass = (window as any)[name];
                if (!SensorClass) {
                    setState((s: any) => ({ ...s, status: 'Unsupported' }));
                    return;
                }
                const sensor = new SensorClass({ frequency: 60 });
                sensor.onreading = () => setState({ x: sensor.x, y: sensor.y, z: sensor.z, status: 'Active' });
                sensor.onerror = (e: any) => setState((s: any) => ({ ...s, status: e.error.name === 'NotAllowedError' ? 'Permission Denied' : 'Error' }));
                sensor.start();
                return () => sensor.stop();
            } catch (e) {
                setState((s: any) => ({ ...s, status: 'Unsupported' }));
            }
        };

        const cleanupAccel = startSensor('Accelerometer', setAccel);
        const cleanupGyro = startSensor('Gyroscope', setGyro);
        const cleanupMagneto = startSensor('Magnetometer', setMagneto);

        return () => {
            if (geoId) navigator.geolocation.clearWatch(geoId);
            if (cleanupAccel) cleanupAccel();
            if (cleanupGyro) cleanupGyro();
            if (cleanupMagneto) cleanupMagneto();
        };
    }, []);

    const renderSensorData = (name: string, data: any) => (
        <div className="border-t border-gray-700 pt-2 mt-2">
            <h4 className="font-semibold text-gray-400 text-sm">{name}</h4>
            {data.status === 'Active' ? (
                <>
                    <InfoRow label="X" value={data.x?.toFixed(3)} />
                    <InfoRow label="Y" value={data.y?.toFixed(3)} />
                    <InfoRow label="Z" value={data.z?.toFixed(3)} />
                </>
            ) : <InfoRow label="Status" value={data.status} valueClassName="text-yellow-400" />}
        </div>
    );

    return (
        <DashboardCard title="Location & Motion Sensors" icon={<LocationIcon />} className={className}>
            {location.status === 'Active' ? (
                <>
                    <InfoRow label="Latitude" value={location.latitude?.toFixed(5)} />
                    <InfoRow label="Longitude" value={location.longitude?.toFixed(5)} />
                    <InfoRow label="Altitude" value={location.altitude ? `${location.altitude.toFixed(2)}m` : 'N/A'} />
                    <InfoRow label="Speed" value={location.speed ? `${(location.speed * 3.6).toFixed(2)} km/h` : 'N/A'} />
                </>
            ) : <InfoRow label="Location Status" value={location.status} valueClassName="text-yellow-400" />}
            {renderSensorData('Accelerometer', accel)}
            {renderSensorData('Gyroscope', gyro)}
            {renderSensorData('Magnetometer', magneto)}
        </DashboardCard>
    );
};

export default SensorsCard;
