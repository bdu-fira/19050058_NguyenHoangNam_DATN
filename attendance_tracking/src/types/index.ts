// Types based on the API documentation

export interface AuthResponse {
  token: string;
}

export interface User {
  id: number;
  username: string;
  email: string;
}

export interface Student {
  ma_sv: string;
  ho_ten: string;
  ngay_sinh: string;
  email: string;
  so_dien_thoai?: string | null;
}

export interface CreateStudentPayload {
  ma_sv: string;
  ho_ten: string;
  ngay_sinh: string;
  email: string;
  so_dien_thoai?: string | null;
}

export interface StudentShort {
    ma_sv: string;
    ho_ten: string;
}

export interface MonHoc {
  ma_mh: string;
  ten_mh: string;
}

export interface GiangVien {
    id: number;
    username: string;
}

export interface LopHoc {
  id: number;
  ma_lop: string;
  ten_lop: string;
  hoc_ky: string;
  nam_hoc: string;
  mon_hoc: MonHoc;
  giang_vien: GiangVien;
  sinh_vien: string[]; // Array of student IDs (ma_sv)
}

export interface BuoiHoc {
    id: number;
    lop_hoc: number;
    ngay_dien_ra: string;
    tieu_de: string;
    thong_ke?: {
        co_mat: number;
        vang_mat: number;
    };
    diem_danh_url?: string;
}

export type DiemDanhStatus = 'present' | 'absent';

export interface DiemDanhRecord {
    id: number;
    buoi_hoc: number;
    sinh_vien: StudentShort;
    trang_thai: DiemDanhStatus | 'unmarked' | string; // Allow for other statuses from API
    ghi_chu: string | null;
}

export interface DangKyHocResponse {
  id: number;
  sinh_vien: string; // ma_sv
  lop_hoc: number; // class id
}


// Kept for QR Scanner page
export interface ScannedItem {
  id:string;
  data: string;
  timestamp: string;
}

// Old types below are no longer used for core features

export interface Course {
  id: string; 
  name: string;
  code: string;
  description?: string;
  totalEnrolled?: number;
}

export interface CheckInRecord {
  id: string;
  courseId: string;
  studentName: string;
  studentId: string;
  photoUrl: string;
  timestamp: string;
  checkinDate: string;
}