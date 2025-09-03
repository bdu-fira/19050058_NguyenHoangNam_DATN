import { AuthResponse, LopHoc, BuoiHoc, DiemDanhRecord, DiemDanhStatus, Student, CreateStudentPayload, DangKyHocResponse } from '../types';

const API_BASE_URL = 'http://127.0.0.1:8000/api';

class ApiService {
  private token: string | null = null;

  setToken(token: string | null) {
    this.token = token;
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;
    
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...options.headers,
    };
    
    if (this.token) {
      headers['Authorization'] = `Token ${this.token}`;
    }

    const config: RequestInit = {
      ...options,
      headers,
    };

    try {
      const response = await fetch(url, config);
      if (!response.ok) {
        let errorBody;
        try {
            errorBody = await response.json();
        } catch(e) {
            errorBody = { detail: `Request failed with status ${response.status}` };
        }
        const errorMessage = errorBody.detail || errorBody.non_field_errors?.[0] || JSON.stringify(errorBody) || 'An API error occurred';
        const error: any = new Error(errorMessage);
        error.errorBody = errorBody; // Attach body for more detailed error handling
        throw error;
      }
      if (response.status === 204) { // No Content
        return null as T;
      }
      return response.json();
    } catch (error) {
      console.error('API request error:', error);
      throw error;
    }
  }

  // --- Auth ---
  async login(username: string, password: string): Promise<AuthResponse> {
    return this.request<AuthResponse>('/login/', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
  }

  // --- Sinh viên (Students) ---
  async getStudents(): Promise<Student[]> {
    return this.request<Student[]>('/sinhvien/');
  }

  async createStudent(studentData: CreateStudentPayload): Promise<Student> {
    const payload = { ...studentData };
    if (!payload.so_dien_thoai) {
        payload.so_dien_thoai = null;
    }
    return this.request<Student>('/sinhvien/', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  // --- Lớp học (Classes) ---
  async getClasses(): Promise<LopHoc[]> {
    return this.request<LopHoc[]>('/lophoc/');
  }

  async getClassById(id: string): Promise<LopHoc> {
    return this.request<LopHoc>(`/lophoc/${id}/`);
  }

  // --- Buổi học (Sessions) ---
  async getSessionsForClass(classId: string): Promise<BuoiHoc[]> {
    return this.request<BuoiHoc[]>(`/buoihoc/?lop_hoc=${classId}`);
  }

  async createSession(lop_hoc: number, tieu_de: string, ngay_dien_ra: string): Promise<BuoiHoc> {
    return this.request<BuoiHoc>('/buoihoc/', {
        method: 'POST',
        body: JSON.stringify({ lop_hoc, tieu_de, ngay_dien_ra }),
    });
  }

  // --- Điểm danh (Attendance) ---
  async getAttendanceForSession(sessionId: string): Promise<DiemDanhRecord[]> {
     return this.request<DiemDanhRecord[]>(`/buoihoc/${sessionId}/diemdanh/`);
  }

  async updateAttendanceStatus(recordId: number, status: DiemDanhStatus, notes: string = ''): Promise<DiemDanhRecord> {
      return this.request<DiemDanhRecord>(`/diemdanh/${recordId}/`, {
          method: 'PATCH',
          body: JSON.stringify({
              trang_thai: status,
              ghi_chu: notes,
          }),
      });
  }

  // --- Đăng ký học (Enrollment) ---
  async registerStudentToClass(sinh_vien: string, lop_hoc: number): Promise<DangKyHocResponse> {
      return this.request<DangKyHocResponse>('/dangkyhoc/', {
          method: 'POST',
          body: JSON.stringify({ sinh_vien, lop_hoc }),
      });
  }
}

const api = new ApiService();
export default api;