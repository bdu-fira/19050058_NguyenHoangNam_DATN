import React, { useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import { Student, CreateStudentPayload } from '../types';

const StudentManagementPage: React.FC = () => {
    const [students, setStudents] = useState<Student[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    const [newStudent, setNewStudent] = useState<CreateStudentPayload>({
        ma_sv: '',
        ho_ten: '',
        ngay_sinh: '',
        email: '',
        so_dien_thoai: ''
    });
    const [formError, setFormError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

    const fetchStudents = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            const data = await api.getStudents();
            setStudents(data);
        } catch (err: any) {
            setError(err.message || "Failed to fetch students.");
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchStudents();
    }, [fetchStudents]);
    
    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setNewStudent(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setFormError(null);
        setIsSubmitting(true);
        try {
            await api.createStudent(newStudent);
            setNewStudent({ ma_sv: '', ho_ten: '', ngay_sinh: '', email: '', so_dien_thoai: '' }); // Reset form
            await fetchStudents(); // Refresh list
        } catch (err: any) {
            // The error from the API is often an object with field names as keys
            let detailedError = err.message || "Failed to create student.";
            if (typeof err.errorBody === 'object' && err.errorBody !== null) {
                const messages = Object.entries(err.errorBody).map(([key, value]) => `${key}: ${(value as string[]).join(', ')}`);
                detailedError = messages.join(' ');
            }
            setFormError(detailedError);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="container mx-auto p-4 md:p-6">
            <h1 className="text-3xl md:text-4xl font-bold text-sky-400 mb-6">Student Management</h1>

            {/* Add Student Form */}
            <div className="bg-gray-800 p-4 md:p-6 rounded-lg shadow-xl mb-8">
                <h2 className="text-2xl font-semibold text-sky-500 mb-4">Add New Student</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="ma_sv" className="block text-sm font-medium text-gray-300">Student ID (Mã SV)</label>
                            <input type="text" name="ma_sv" id="ma_sv" value={newStudent.ma_sv} onChange={handleInputChange} required className="mt-1 block w-full bg-gray-700 border-gray-600 rounded-md shadow-sm text-white p-2" />
                        </div>
                        <div>
                            <label htmlFor="ho_ten" className="block text-sm font-medium text-gray-300">Full Name (Họ tên)</label>
                            <input type="text" name="ho_ten" id="ho_ten" value={newStudent.ho_ten} onChange={handleInputChange} required className="mt-1 block w-full bg-gray-700 border-gray-600 rounded-md shadow-sm text-white p-2" />
                        </div>
                        <div>
                            <label htmlFor="ngay_sinh" className="block text-sm font-medium text-gray-300">Date of Birth (YYYY-MM-DD)</label>
                            <input type="date" name="ngay_sinh" id="ngay_sinh" value={newStudent.ngay_sinh} onChange={handleInputChange} required className="mt-1 block w-full bg-gray-700 border-gray-600 rounded-md shadow-sm text-white p-2" />
                        </div>
                        <div>
                            <label htmlFor="email" className="block text-sm font-medium text-gray-300">Email</label>
                            <input type="email" name="email" id="email" value={newStudent.email} onChange={handleInputChange} required className="mt-1 block w-full bg-gray-700 border-gray-600 rounded-md shadow-sm text-white p-2" />
                        </div>
                        <div className="md:col-span-2">
                            <label htmlFor="so_dien_thoai" className="block text-sm font-medium text-gray-300">Phone Number (Optional)</label>
                            <input type="text" name="so_dien_thoai" id="so_dien_thoai" value={newStudent.so_dien_thoai || ''} onChange={handleInputChange} className="mt-1 block w-full bg-gray-700 border-gray-600 rounded-md shadow-sm text-white p-2" />
                        </div>
                    </div>
                    {formError && <p className="text-red-400 text-sm mt-2">{formError}</p>}
                    <button type="submit" disabled={isSubmitting} className="w-full md:w-auto px-6 py-2 bg-sky-600 text-white font-medium rounded-md shadow-sm hover:bg-sky-700 disabled:bg-gray-500">
                        {isSubmitting ? 'Submitting...' : 'Add Student'}
                    </button>
                </form>
            </div>

            {/* Student List */}
            <div className="bg-gray-800 p-4 md:p-6 rounded-lg shadow-xl">
                <h2 className="text-2xl font-semibold text-sky-500 mb-4">Student List ({students.length})</h2>
                {isLoading ? <p className="text-gray-400">Loading students...</p> : 
                 error ? <p className="text-red-400">{error}</p> :
                 <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-700">
                        <thead className="bg-gray-700">
                            <tr>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Student ID</th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Full Name</th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Email</th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Date of Birth</th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Phone</th>
                            </tr>
                        </thead>
                        <tbody className="bg-gray-800 divide-y divide-gray-700">
                            {students.map(student => (
                                <tr key={student.ma_sv} className="hover:bg-gray-700/50">
                                    <td className="px-4 py-3 whitespace-nowrap text-sm font-mono text-gray-300">{student.ma_sv}</td>
                                    <td className="px-4 py-3 whitespace-nowrap text-sm text-white">{student.ho_ten}</td>
                                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-300">{student.email}</td>
                                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-300">{student.ngay_sinh}</td>
                                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-300">{student.so_dien_thoai || 'N/A'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                 </div>
                }
            </div>
        </div>
    );
};

export default StudentManagementPage;