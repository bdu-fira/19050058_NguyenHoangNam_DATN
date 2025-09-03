import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { LopHoc, BuoiHoc, DiemDanhRecord, DiemDanhStatus, Student } from '../types';
import api from '../services/api';

const CourseCheckinDetailsPage: React.FC = () => {
  const { courseId } = useParams<{ courseId: string }>();
  
  // Class and Session Data
  const [lopHoc, setLopHoc] = useState<LopHoc | null>(null);
  const [sessions, setSessions] = useState<BuoiHoc[]>([]);
  const [selectedSessionId, setSelectedSessionId] = useState<string>('');
  const [attendanceRecords, setAttendanceRecords] = useState<DiemDanhRecord[]>([]);
  
  // Page State
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Add Session Form State
  const [showAddSession, setShowAddSession] = useState(false);
  const [newSessionTitle, setNewSessionTitle] = useState('');
  const [newSessionDate, setNewSessionDate] = useState(new Date().toISOString().split('T')[0]);
  const [sessionError, setSessionError] = useState('');

  // Register Student Form State
  const [allStudents, setAllStudents] = useState<Student[]>([]);
  const [studentToRegister, setStudentToRegister] = useState('');
  const [registerError, setRegisterError] = useState('');

  const fetchClassAndSessions = useCallback(async () => {
      if (!courseId) return;
      setIsLoading(true);
      setError(null);
      try {
        const classDetails = await api.getClassById(courseId);
        setLopHoc(classDetails);
        const sessionData = await api.getSessionsForClass(courseId);
        setSessions(sessionData);
        if (sessionData.length > 0 && !selectedSessionId) {
          setSelectedSessionId(String(sessionData[0].id));
        }
      } catch (e) {
        console.error("Error loading data:", e);
        setError("Failed to load class data. Please try again.");
      } finally {
        setIsLoading(false);
      }
  }, [courseId, selectedSessionId]);

  useEffect(() => {
    fetchClassAndSessions();
    
    // Fetch all students for registration dropdown
    api.getStudents()
      .then(setAllStudents)
      .catch(() => setRegisterError("Could not load student list for registration."));

  }, [courseId]); // Fetch only on courseId change

  useEffect(() => {
    const loadAttendance = async () => {
      if (!selectedSessionId) {
        setAttendanceRecords([]);
        return;
      };
      try {
        const attendanceData = await api.getAttendanceForSession(selectedSessionId);
        setAttendanceRecords(attendanceData);
      } catch (e) {
        console.error("Error loading attendance:", e);
        setError(`Failed to load attendance for session ${selectedSessionId}.`);
      }
    };
    loadAttendance();
  }, [selectedSessionId]);

  const handleUpdateStatus = useCallback(async (recordId: number, status: DiemDanhStatus) => {
    try {
        const updatedRecord = await api.updateAttendanceStatus(recordId, status, "Updated via web app");
        setAttendanceRecords(prevRecords => 
            prevRecords.map(rec => rec.id === updatedRecord.id ? {...rec, trang_thai: updatedRecord.trang_thai, ghi_chu: updatedRecord.ghi_chu} : rec)
        );
    } catch(e) {
        console.error("Failed to update status", e);
        alert("Failed to update attendance status. Please check your connection and try again.");
    }
  }, []);

  const handleCreateSession = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSessionTitle || !newSessionDate || !courseId) {
        setSessionError("Title and date are required.");
        return;
    }
    setSessionError('');
    try {
        await api.createSession(parseInt(courseId, 10), newSessionTitle, newSessionDate);
        // Refetch sessions
        const sessionData = await api.getSessionsForClass(courseId);
        setSessions(sessionData);
        setShowAddSession(false);
        setNewSessionTitle('');
    } catch(err: any) {
        setSessionError(err.message || "Failed to create session.");
    }
  };
  
  const handleRegisterStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentToRegister || !courseId) {
        setRegisterError("Please select a student to register.");
        return;
    }
    setRegisterError('');
    try {
        await api.registerStudentToClass(studentToRegister, parseInt(courseId, 10));
        setStudentToRegister('');
        // Refresh class details to update student list/count
        const classDetails = await api.getClassById(courseId);
        setLopHoc(classDetails);
        alert("Student registered successfully!");
    } catch(err: any) {
        setRegisterError(err.message || "Failed to register student.");
    }
  };

  const summary = useMemo(() => {
    const present = attendanceRecords.filter(r => r.trang_thai === 'present').length;
    const totalEnrolled = lopHoc?.sinh_vien.length ?? 0;
    const absent = attendanceRecords.filter(r => r.trang_thai === 'absent').length;
    const unmarked = totalEnrolled - present - absent;
    return { present, absent, unmarked, totalEnrolled };
  }, [attendanceRecords, lopHoc]);

  const availableStudentsToRegister = useMemo(() => {
    const enrolledIds = new Set(lopHoc?.sinh_vien || []);
    return allStudents.filter(s => !enrolledIds.has(s.ma_sv));
  }, [allStudents, lopHoc]);

  if (isLoading) {
    return <div className="text-center p-10 text-xl text-gray-400">Loading class details...</div>;
  }

  if (error) {
    return (
      <div className="text-center p-10">
        <p className="text-xl text-red-400">{error}</p>
        <Link to="/courses" className="mt-4 inline-block px-4 py-2 bg-sky-500 text-white rounded hover:bg-sky-600">
          &larr; Back to Classes
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 md:p-6">
      <div className="mb-6">
        <Link to="/courses" className="text-sky-400 hover:text-sky-300 hover:underline text-sm">
          &larr; Back to All Classes
        </Link>
        <h1 className="text-3xl md:text-4xl font-bold text-sky-400 mt-2">
          {lopHoc?.ten_lop} <span className="text-2xl text-gray-500">({lopHoc?.ma_lop})</span>
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Create Session Form */}
        <div className="bg-gray-800 p-4 md:p-6 rounded-lg shadow-xl">
            <h3 className="text-xl font-semibold text-sky-500 mb-3">Add New Session</h3>
            <button onClick={() => setShowAddSession(!showAddSession)} className="w-full mb-3 px-4 py-2 bg-teal-500 text-white text-sm font-medium rounded-md shadow-sm hover:bg-teal-600">
                {showAddSession ? 'Cancel' : 'Create New Session'}
            </button>
            {showAddSession && (
                <form onSubmit={handleCreateSession} className="space-y-4">
                    <div>
                        <label htmlFor="sessionTitle" className="block text-sm font-medium text-gray-300">Session Title</label>
                        <input type="text" id="sessionTitle" value={newSessionTitle} onChange={e => setNewSessionTitle(e.target.value)} className="mt-1 block w-full bg-gray-700 border-gray-600 rounded-md shadow-sm text-white" required />
                    </div>
                    <div>
                        <label htmlFor="sessionDate" className="block text-sm font-medium text-gray-300">Date</label>
                        <input type="date" id="sessionDate" value={newSessionDate} onChange={e => setNewSessionDate(e.target.value)} className="mt-1 block w-full bg-gray-700 border-gray-600 rounded-md shadow-sm text-white" required />
                    </div>
                    {sessionError && <p className="text-red-400 text-sm">{sessionError}</p>}
                    <button type="submit" className="w-full px-4 py-2 bg-sky-600 text-white font-medium rounded-md shadow-sm hover:bg-sky-700">Add Session</button>
                </form>
            )}
        </div>
        {/* Register Student Form */}
        <div className="bg-gray-800 p-4 md:p-6 rounded-lg shadow-xl">
            <h3 className="text-xl font-semibold text-sky-500 mb-3">Register Student to Class</h3>
            <form onSubmit={handleRegisterStudent} className="space-y-4">
                <div>
                    <label htmlFor="studentRegister" className="block text-sm font-medium text-gray-300">Select Student</label>
                    <select id="studentRegister" value={studentToRegister} onChange={e => setStudentToRegister(e.target.value)} className="mt-1 block w-full bg-gray-700 border-gray-600 rounded-md shadow-sm text-white" required>
                        <option value="">-- Select a student --</option>
                        {availableStudentsToRegister.map(s => <option key={s.ma_sv} value={s.ma_sv}>{s.ho_ten} ({s.ma_sv})</option>)}
                    </select>
                </div>
                {registerError && <p className="text-red-400 text-sm">{registerError}</p>}
                <button type="submit" className="w-full px-4 py-2 bg-sky-600 text-white font-medium rounded-md shadow-sm hover:bg-sky-700">Register Student</button>
            </form>
        </div>
      </div>

      <div className="bg-gray-800 p-4 md:p-6 rounded-lg shadow-xl mb-6">
        <label htmlFor="sessionSelect" className="block text-sm font-medium text-gray-300 mb-1">
          Select Session to View Attendance:
        </label>
        <select
          id="sessionSelect"
          value={selectedSessionId}
          onChange={(e) => setSelectedSessionId(e.target.value)}
          className="appearance-none block w-full px-3 py-2 border border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-sky-500 focus:border-sky-500 sm:text-sm bg-gray-700 text-white"
        >
          {sessions.length === 0 && <option>No sessions found for this class.</option>}
          {sessions.map(session => (
            <option key={session.id} value={session.id}>
              {session.tieu_de} ({new Date(session.ngay_dien_ra + 'T00:00:00').toLocaleDateString()})
            </option>
          ))}
        </select>
      </div>

      {selectedSessionId && (
        <>
        <div className="bg-gray-800 p-4 md:p-6 rounded-lg shadow-xl mb-6">
             <h3 className="text-xl font-semibold text-sky-500 mb-3">Attendance Summary</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
                <div className="bg-gray-700 p-3 rounded-md">
                    <p className="text-xs text-gray-400 uppercase">Total Enrolled</p>
                    <p className="text-2xl font-bold text-sky-300">{summary.totalEnrolled}</p>
                </div>
                <div className="bg-gray-700 p-3 rounded-md">
                    <p className="text-xs text-gray-400 uppercase">Present</p>
                    <p className="text-2xl font-bold text-green-400">{summary.present}</p>
                </div>
                <div className="bg-gray-700 p-3 rounded-md">
                    <p className="text-xs text-gray-400 uppercase">Absent</p>
                    <p className="text-2xl font-bold text-red-400">{summary.absent}</p>
                </div>
                 <div className="bg-gray-700 p-3 rounded-md">
                    <p className="text-xs text-gray-400 uppercase">Unmarked</p>
                    <p className="text-2xl font-bold text-yellow-400">{summary.unmarked}</p>
                </div>
            </div>
        </div>
        <div className="bg-gray-800 p-4 md:p-6 rounded-lg shadow-xl">
          <h2 className="text-2xl font-semibold text-sky-500 mb-4">
            Attendance Records
            <span className="text-lg text-gray-400 ml-2">({attendanceRecords.length} students)</span>
          </h2>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-700">
              <thead className="bg-gray-700">
                <tr>
                  <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Student Name</th>
                  <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Student ID</th>
                  <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Status</th>
                  <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-gray-800 divide-y divide-gray-700">
                {attendanceRecords.map(record => (
                  <tr key={record.id} className="hover:bg-gray-700/50 transition-colors">
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-200">{record.sinh_vien.ho_ten}</td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-300 font-mono">{record.sinh_vien.ma_sv}</td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        record.trang_thai === 'present' ? 'bg-green-200 text-green-800' : 
                        record.trang_thai === 'absent' ? 'bg-red-200 text-red-800' : 'bg-yellow-200 text-yellow-800'
                      }`}>
                        {record.trang_thai}
                      </span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm space-x-2">
                        <button onClick={() => handleUpdateStatus(record.id, 'present')} className="px-2 py-1 text-xs bg-green-600 hover:bg-green-700 text-white rounded disabled:opacity-50" disabled={record.trang_thai === 'present'}>Present</button>
                        <button onClick={() => handleUpdateStatus(record.id, 'absent')} className="px-2 py-1 text-xs bg-red-600 hover:bg-red-700 text-white rounded disabled:opacity-50" disabled={record.trang_thai === 'absent'}>Absent</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        </>
      )}
    </div>
  );
};

export default CourseCheckinDetailsPage;