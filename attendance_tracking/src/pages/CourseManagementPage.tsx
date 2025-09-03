import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { LopHoc } from '../types';
import api from '../services/api';

const CourseManagementPage: React.FC = () => {
  const [classes, setClasses] = useState<LopHoc[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchClasses = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const data = await api.getClasses();
        setClasses(data);
      } catch (err: any) {
        setError(err.message || "Failed to fetch classes. You may need to log in again.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchClasses();
  }, []);

  return (
    <div className="container mx-auto p-4 md:p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl md:text-4xl font-bold text-sky-400">Class Management</h1>
      </div>

      {isLoading && <p className="text-center text-gray-400">Loading classes...</p>}
      
      {error && (
        <div className="p-4 mb-4 text-sm text-red-400 bg-red-900 bg-opacity-50 border border-red-700 rounded-md">
          <p className="font-bold">Error:</p>
          <p>{error}</p>
        </div>
      )}

      {!isLoading && !error && (
        <div className="bg-gray-800 p-4 md:p-6 rounded-lg shadow-xl">
          <h2 className="text-2xl font-semibold text-sky-500 mb-4">Available Classes ({classes.length})</h2>
          {classes.length === 0 ? (
            <p className="text-gray-400">No classes found.</p>
          ) : (
            <ul className="space-y-4">
              {classes.map(cls => (
                <li key={cls.id} className="bg-gray-700 p-4 rounded-lg shadow-md flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                  <div>
                    <h3 className="text-xl font-semibold text-sky-300">{cls.ten_lop}</h3>
                    <p className="text-sm text-gray-400 font-mono">ID: {cls.ma_lop}</p>
                    <p className="text-sm text-gray-300 mt-1">Subject: {cls.mon_hoc.ten_mh} ({cls.mon_hoc.ma_mh})</p>
                    <p className="text-sm text-gray-400 mt-1">
                      Term: {cls.hoc_ky} | Year: {cls.nam_hoc} | Students: {cls.sinh_vien.length}
                    </p>
                  </div>
                  <Link
                    to={`/courses/${cls.id}/checkins`}
                    className="mt-2 sm:mt-0 px-4 py-2 bg-teal-500 hover:bg-teal-600 text-white text-sm font-medium rounded-md shadow-sm transition-colors whitespace-nowrap"
                    aria-label={`View check-ins for ${cls.ten_lop}`}
                  >
                    View Sessions
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
};

export default CourseManagementPage;