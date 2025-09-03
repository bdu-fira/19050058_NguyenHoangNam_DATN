import React, { useState, useEffect, useRef } from 'react';
import DashboardCard from './DashboardCard';
import ActionButton from './ActionButton';
import StatusBadge from './StatusBadge';
import { MediaIcon } from './Icons';

const MediaCard: React.FC<{className?: string}> = ({className}) => {
    const [devices, setDevices] = useState<{ audio: MediaDeviceInfo[], video: MediaDeviceInfo[] }>({ audio: [], video: [] });
    const [selectedDevices, setSelectedDevices] = useState({ audio: '', video: '' });
    const [stream, setStream] = useState<MediaStream | null>(null);
    const [status, setStatus] = useState('Idle');
    const [recording, setRecording] = useState(false);
    const [photo, setPhoto] = useState<string | null>(null);
    const [video, setVideo] = useState<string | null>(null);
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const recordedChunksRef = useRef<Blob[]>([]);

    useEffect(() => {
        navigator.mediaDevices.enumerateDevices().then(d => {
            const audioInputs = d.filter(({ kind }) => kind === 'audioinput');
            const videoInputs = d.filter(({ kind }) => kind === 'videoinput');
            setDevices({ audio: audioInputs, video: videoInputs });
            if(videoInputs.length > 0 && !selectedDevices.video) {
                setSelectedDevices(s => ({...s, video: videoInputs[0].deviceId}));
            }
            if(audioInputs.length > 0 && !selectedDevices.audio) {
                setSelectedDevices(s => ({...s, audio: audioInputs[0].deviceId}));
            }
        });
        return () => {
             stream?.getTracks().forEach(track => track.stop());
        }
    }, [stream]);
    
    const stopStream = () => {
        if (stream) {
            stream.getTracks().forEach(track => track.stop());
            setStream(null);
            setStatus('Idle');
        }
    };

    const startStream = async (type: 'user' | 'display') => {
        stopStream();
        try {
            setStatus(`Starting ${type === 'user' ? 'camera' : 'screen share'}...`);
            const mediaStream = type === 'user'
                ? await navigator.mediaDevices.getUserMedia({
                    audio: { deviceId: selectedDevices.audio ? { exact: selectedDevices.audio } : undefined },
                    video: { deviceId: selectedDevices.video ? { exact: selectedDevices.video } : undefined },
                })
                : await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true });

            setStream(mediaStream);
            if (videoRef.current) videoRef.current.srcObject = mediaStream;
            setStatus('Active');
            mediaStream.getVideoTracks()[0].onended = stopStream; // For screen share stop button
        } catch (error: any) {
            setStatus(`Error: ${error.message}`);
        }
    };
    
    const capturePhoto = () => {
        if (!videoRef.current || !canvasRef.current || !stream) return;
        const video = videoRef.current;
        const canvas = canvasRef.current;
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        canvas.getContext('2d')?.drawImage(video, 0, 0);
        setPhoto(canvas.toDataURL('image/png'));
    };
    
    const toggleRecording = () => {
        if (recording) { // Stop
            mediaRecorderRef.current?.stop();
            setRecording(false);
        } else { // Start
            if (!stream) return;
            setVideo(null);
            recordedChunksRef.current = [];
            mediaRecorderRef.current = new MediaRecorder(stream);
            mediaRecorderRef.current.ondataavailable = e => {
                if(e.data.size > 0) recordedChunksRef.current.push(e.data);
            };
            mediaRecorderRef.current.onstop = () => {
                const blob = new Blob(recordedChunksRef.current, { type: 'video/webm' });
                setVideo(URL.createObjectURL(blob));
            };
            mediaRecorderRef.current.start();
            setRecording(true);
        }
    };

    return (
        <DashboardCard title="Media Tools" icon={<MediaIcon />} className={className}>
            <div className="flex gap-4 flex-wrap">
                <select value={selectedDevices.video} onChange={e => setSelectedDevices(d => ({...d, video: e.target.value}))} className="bg-gray-700 p-2 rounded-md text-sm">
                    {devices.video.map(d => <option key={d.deviceId} value={d.deviceId}>{d.label}</option>)}
                </select>
                <select value={selectedDevices.audio} onChange={e => setSelectedDevices(d => ({...d, audio: e.target.value}))} className="bg-gray-700 p-2 rounded-md text-sm">
                    {devices.audio.map(d => <option key={d.deviceId} value={d.deviceId}>{d.label}</option>)}
                </select>
            </div>
            <div className="flex gap-2 flex-wrap mt-2">
                <ActionButton onClick={() => startStream('user')} className="bg-sky-600 text-white hover:bg-sky-700">Start Camera & Mic</ActionButton>
                <ActionButton onClick={() => startStream('display')} className="bg-sky-600 text-white hover:bg-sky-700">Share Screen</ActionButton>
                <ActionButton onClick={stopStream} disabled={!stream} className="bg-red-600 text-white hover:bg-red-700">Stop Devices</ActionButton>
            </div>
             <StatusBadge status={status === 'Active' ? 'success' : 'info'} >{status}</StatusBadge>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2 flex-grow">
                <div className="bg-black rounded-md relative flex items-center justify-center">
                    <video ref={videoRef} autoPlay playsInline muted className={`w-full h-full object-contain ${!stream && 'hidden'}`}></video>
                    {!stream && <p className="text-gray-500">Video feed off</p>}
                    <canvas ref={canvasRef} className="hidden"></canvas>
                </div>
                <div>
                     <div className="flex flex-wrap gap-2 mb-4">
                        <ActionButton onClick={capturePhoto} disabled={!stream} className="bg-teal-600 hover:bg-teal-700 text-white flex-1">Capture Photo</ActionButton>
                        <ActionButton onClick={toggleRecording} disabled={!stream} className={`${recording ? 'bg-orange-500 hover:bg-orange-600' : 'bg-teal-600 hover:bg-teal-700'} text-white flex-1`}>{recording ? 'Stop Recording' : 'Start Recording'}</ActionButton>
                     </div>
                     <div className="grid grid-cols-2 gap-2">
                        {photo && <div><p className="text-sm mb-1">Photo:</p><a href={photo} download="capture.png"><img src={photo} className="rounded-md border-2 border-gray-600" alt="capture"/></a></div>}
                        {video && <div><p className="text-sm mb-1">Video:</p><video src={video} controls className="rounded-md w-full"></video><a href={video} download="recording.webm" className="text-sky-400 text-sm hover:underline">Download</a></div>}
                     </div>
                </div>
            </div>
        </DashboardCard>
    );
};

export default MediaCard;