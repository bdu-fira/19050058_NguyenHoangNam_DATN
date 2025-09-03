import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Course, CheckInRecord } from '../types';

const CheckinPage: React.FC = () => {
  // Form and data state
  const [fullName, setFullName] = useState<string>('');
  const [studentId, setStudentId] = useState<string>('');
  const [selectedCourseId, setSelectedCourseId] = useState<string>('');
  const [availableCourses, setAvailableCourses] = useState<Course[]>([]);
  
  // Camera and UI state
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isStarting, setIsStarting] = useState<boolean>(false);
  const [submitMessage, setSubmitMessage] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Load courses from localStorage
  useEffect(() => {
    try {
      const storedCourses = localStorage.getItem('courses');
      if (storedCourses) {
        const parsedCourses: Course[] = JSON.parse(storedCourses);
        setAvailableCourses(parsedCourses);
        if (parsedCourses.length > 0 && !selectedCourseId) {
          setSelectedCourseId(parsedCourses[0].id);
        }
      }
    } catch (error) {
      console.error("Failed to load courses from localStorage:", error);
      setCameraError("Could not load course list.");
    }
  }, [selectedCourseId]);

  // Effect to manage the video stream attachment and cleanup
  useEffect(() => {
    const videoElement = videoRef.current;
    if (videoElement && stream) {
      if(videoElement.srcObject !== stream) {
        videoElement.srcObject = stream;
        videoElement.play().catch(err => {
            if (err.name !== 'AbortError') {
                console.error("Video play error:", err);
                setCameraError("Failed to play video stream. It might be in use.");
            }
        });
      }
    }
    
    // Cleanup effect for when stream changes or component unmounts
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
      if (videoElement) {
        videoElement.srcObject = null;
      }
    };
  }, [stream]);

  const handleStartCamera = async () => {
    if (isStarting) return;

    setIsStarting(true);
    setCameraError(null);
    setCapturedImage(null);
    
    // Stop any existing stream by setting it to null, which triggers the cleanup in useEffect
    if (stream) {
        setStream(null);
    }

    try {
      // A small delay to allow the old stream to fully stop before starting a new one
      await new Promise(resolve => setTimeout(resolve, 100)); 
      const mediaStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
      setStream(mediaStream); // Trigger the useEffect to handle the new stream
    } catch (err: any) {
      console.error("Error accessing camera:", err);
      let friendlyMessage = `Error accessing camera: ${err.message}`;
      if (err.name === "NotAllowedError" || err.name === "PermissionDeniedError") {
        friendlyMessage = "Camera permission denied. Please enable camera access in your browser settings.";
      } else if (err.name === "NotFoundError" || err.name === "DevicesNotFoundError") {
        friendlyMessage = "No camera found. Please ensure a camera is connected and enabled.";
      }
      setCameraError(friendlyMessage);
      setStream(null); // Ensure stream is cleared on error
    } finally {
      setIsStarting(false);
    }
  };

  const handleCapturePhoto = () => {
    if (!videoRef.current || !canvasRef.current || !stream) {
      setCameraError("Camera is not active.");
      return;
    }

    setCameraError(null);
    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const context = canvas.getContext('2d');
    
    if (context) {
      // Create a mirror image effect for the capture to match the preview
      context.translate(canvas.width, 0);
      context.scale(-1, 1);
      context.drawImage(video, 0, 0, canvas.width, canvas.height);
      const imageDataUrl = canvas.toDataURL('image/png');
      setCapturedImage(imageDataUrl);
    } else {
      setCameraError("Could not get canvas context to capture image.");
    }
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitMessage(null);
    if (!fullName || !studentId || !capturedImage || !selectedCourseId) {
      alert('Please fill in all fields, select a course, and capture a photo.');
      return;
    }

    const now = new Date();
    const newCheckIn: CheckInRecord = {
      id: `${now.getTime()}-${Math.random().toString(36).substring(2, 9)}`,
      courseId: selectedCourseId,
      studentName: fullName,
      studentId: studentId,
      photoUrl: capturedImage,
      timestamp: now.toISOString(),
      checkinDate: now.toISOString().split('T')[0], 
    };

    try {
      const existingCheckInsRaw = localStorage.getItem('checkIns');
      const existingCheckIns: CheckInRecord[] = existingCheckInsRaw ? JSON.parse(existingCheckInsRaw) : [];
      existingCheckIns.push(newCheckIn);
      localStorage.setItem('checkIns', JSON.stringify(existingCheckIns));
      
      setSubmitMessage('Check-in submitted successfully!');
      setFullName('');
      setStudentId('');
      setCapturedImage(null); 
      
      setTimeout(() => setSubmitMessage(null), 5000);
    } catch (error) {
        console.error("Failed to save check-in to localStorage:", error);
        setSubmitMessage("Error: Could not save check-in. Please try again.");
    }
  };
  
  const isCameraActive = stream !== null;
  const canSubmit = fullName && studentId && capturedImage && selectedCourseId;

  return (
    <div className="flex flex-col items-center justify-center py-8 md:py-12">
      <div className="w-full max-w-lg p-6 md:p-8 space-y-6 bg-gray-800 rounded-xl shadow-2xl">
        <h1 className="text-3xl font-bold text-center text-sky-400 mb-6">Student Check-in</h1>

        {submitMessage && (
          <div className={`p-3 mb-4 text-sm rounded-md border ${submitMessage.startsWith("Error:") ? 'text-red-400 bg-red-900 bg-opacity-50 border-red-700' : 'text-green-400 bg-green-900 bg-opacity-50 border-green-700'}`}>
            {submitMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="course" className="block text-sm font-medium text-gray-300 mb-1">
              Select Course
            </label>
            <select
              id="course"
              name="course"
              value={selectedCourseId}
              onChange={(e) => setSelectedCourseId(e.target.value)}
              required
              className="appearance-none block w-full px-3 py-2 border border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-sky-500 focus:border-sky-500 sm:text-sm bg-gray-700 text-white"
              aria-label="Select course for check-in"
            >
              <option value="" disabled={selectedCourseId !== ""}>-- Select a Course --</option>
              {availableCourses.length === 0 && <option disabled>No courses. Add in 'Courses' section.</option>}
              {availableCourses.map(course => (
                <option key={course.id} value={course.id}>
                  {course.name} ({course.code})
                </option>
              ))}
            </select>
          </div>
        
          <div>
            <label htmlFor="fullName" className="block text-sm font-medium text-gray-300 mb-1">
              Full Name
            </label>
            <input
              id="fullName"
              name="fullName"
              type="text"
              autoComplete="name"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="appearance-none block w-full px-3 py-2 border border-gray-600 rounded-md shadow-sm placeholder-gray-500 focus:outline-none focus:ring-sky-500 focus:border-sky-500 sm:text-sm bg-gray-700 text-white"
              placeholder="e.g., Jane Doe"
            />
          </div>

          <div>
            <label htmlFor="studentId" className="block text-sm font-medium text-gray-300 mb-1">
              Student ID
            </label>
            <input
              id="studentId"
              name="studentId"
              type="text"
              autoComplete="off"
              required
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
              className="appearance-none block w-full px-3 py-2 border border-gray-600 rounded-md shadow-sm placeholder-gray-500 focus:outline-none focus:ring-sky-500 focus:border-sky-500 sm:text-sm bg-gray-700 text-white"
              placeholder="e.g., S1234567"
            />
          </div>

          <div className="space-y-4">
            <p className="text-sm font-medium text-gray-300">Selfie Capture</p>
            <div className="bg-gray-700 p-4 rounded-md">
                <div className="aspect-[4/3] w-full bg-gray-600 rounded overflow-hidden mb-3 relative">
                    <video
                        ref={videoRef}
                        className={`w-full h-full object-cover ${isCameraActive ? 'block' : 'hidden'}`}
                        playsInline
                        muted
                        aria-label="Camera feed"
                        style={{ transform: 'scaleX(-1)' }} // Mirror effect for user-facing camera
                    />
                    {!isCameraActive && !cameraError && (
                        <div className="absolute inset-0 flex items-center justify-center text-gray-400">
                           Camera is off. Click "Start Camera".
                        </div>
                    )}
                     {cameraError && (
                        <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center text-red-400 bg-gray-800 bg-opacity-75">
                           <span>{cameraError}</span>
                           {cameraError.toLowerCase().includes("permission") && 
                             <button type="button" onClick={handleStartCamera} className="mt-2 px-3 py-1 text-xs bg-sky-600 hover:bg-sky-700 text-white rounded">Retry Camera</button>
                           }
                        </div>
                    )}
                </div>
                <canvas ref={canvasRef} className="hidden" aria-hidden="true"></canvas>

                <div className="flex flex-col sm:flex-row gap-3">
                    <button
                        type="button"
                        onClick={handleStartCamera}
                        disabled={isStarting}
                        className="flex-1 px-4 py-2 border border-sky-500 text-sky-400 rounded-md hover:bg-sky-500 hover:text-white transition-colors focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-offset-2 focus:ring-offset-gray-800 disabled:opacity-50 disabled:cursor-wait"
                        aria-label={isCameraActive ? "Restart Camera" : "Start Camera"}
                    >
                        {isCameraActive ? 'Restart Camera' : 'Start Camera'}
                    </button>
                    <button
                        type="button"
                        onClick={handleCapturePhoto}
                        disabled={!isCameraActive || isStarting}
                        className="flex-1 px-4 py-2 bg-teal-500 text-white rounded-md hover:bg-teal-600 disabled:bg-gray-500 disabled:cursor-not-allowed transition-colors focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2 focus:ring-offset-gray-800"
                        aria-label="Capture Photo"
                    >
                        Capture Photo
                    </button>
                </div>
            </div>
            
            {capturedImage && (
              <div className="mt-4">
                <p className="text-sm font-medium text-gray-300 mb-1">Photo Preview:</p>
                <img 
                    src={capturedImage} 
                    alt="Captured selfie" 
                    className="rounded-md border border-gray-600 max-w-xs mx-auto shadow-lg" 
                    style={{ maxHeight: '200px', width: 'auto' }}
                />
              </div>
            )}
          </div>

          <div>
            <button
              type="submit"
              disabled={!canSubmit}
              className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-sky-600 hover:bg-sky-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-sky-500 disabled:bg-gray-500 disabled:cursor-not-allowed transition-colors"
              aria-label="Submit Check-in"
            >
              Submit Check-in
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CheckinPage;