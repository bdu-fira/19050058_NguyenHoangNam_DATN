from django.db import models
from django.contrib.auth.models import User

# ## 1. Model Quản lý Sinh viên
# ------------------------------------
class SinhVien(models.Model):
    """Lưu trữ thông tin cơ bản của sinh viên."""
    ma_sv = models.CharField(max_length=20, unique=True, primary_key=True, verbose_name="Mã sinh viên", help_text="Mã số sinh viên duy nhất, ví dụ: 2001200001")
    ho_ten = models.CharField(max_length=255, verbose_name="Họ và tên", help_text="Họ và tên đầy đủ của sinh viên.")
    ngay_sinh = models.DateField(verbose_name="Ngày sinh", help_text="Ngày sinh của sinh viên.")
    email = models.EmailField(unique=True, verbose_name="Email", help_text="Địa chỉ email cá nhân hoặc do trường cấp.")
    so_dien_thoai = models.CharField(max_length=15, blank=True, null=True, verbose_name="Số điện thoại", help_text="Số điện thoại liên lạc (không bắt buộc).")

    class Meta:
        verbose_name = "Sinh viên"
        verbose_name_plural = "Quản lý Sinh viên"

    def __str__(self):
        return f"{self.ma_sv} - {self.ho_ten}"


# ## 2. Model Quản lý Môn học
# ------------------------------------
class MonHoc(models.Model):
    """Lưu trữ thông tin về các môn học trong chương trình đào tạo."""
    ma_mh = models.CharField(max_length=20, unique=True, primary_key=True, verbose_name="Mã môn học", help_text="Mã môn học duy nhất, ví dụ: IT001.")
    ten_mh = models.CharField(max_length=255, verbose_name="Tên môn học", help_text="Tên đầy đủ của môn học.")
    so_tin_chi = models.PositiveIntegerField(verbose_name="Số tín chỉ", help_text="Số tín chỉ của môn học, dùng để tính điểm.")
    mo_ta = models.TextField(blank=True, null=True, verbose_name="Mô tả", help_text="Mô tả ngắn gọn về nội dung môn học (không bắt buộc).")

    class Meta:
        verbose_name = "Môn học"
        verbose_name_plural = "Quản lý Môn học"

    def __str__(self):
        return self.ten_mh


# ## 3. Model Quản lý Lớp học
# ------------------------------------
class LopHoc(models.Model):
    """Đại diện cho một lớp học cụ thể của một môn học trong một học kỳ."""
    ma_lop = models.CharField(max_length=30, unique=True, verbose_name="Mã lớp học", help_text="Mã lớp học duy nhất, ví dụ: IT001.N11.1.")
    ten_lop = models.CharField(max_length=255, verbose_name="Tên lớp học", help_text="Tên lớp học để dễ nhận biết, ví dụ: Lập trình Python - Nhóm 1.")
    mon_hoc = models.ForeignKey(MonHoc, on_delete=models.CASCADE, verbose_name="Môn học", help_text="Môn học được giảng dạy trong lớp này.")
    giang_vien = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, verbose_name="Giảng viên", help_text="Giảng viên phụ trách lớp học.")
    hoc_ky = models.CharField(max_length=50, verbose_name="Học kỳ", help_text="Học kỳ diễn ra lớp học, ví dụ: 'HK1', 'HK2', 'HK Hè'.")
    nam_hoc = models.CharField(max_length=10, verbose_name="Năm học", help_text="Năm học diễn ra lớp học, ví dụ: '2023-2024'.")
    sinh_vien = models.ManyToManyField(SinhVien, through='DangKyHoc', related_name='cac_lop_hoc')

    class Meta:
        verbose_name = "Lớp học"
        verbose_name_plural = "Quản lý Lớp học"

    def __str__(self):
        return f"{self.ma_lop} - {self.mon_hoc.ten_mh}"


# ## 4. Model Đăng ký học (Model trung gian cho LopHoc và SinhVien)
# -----------------------------------------------------------------
class DangKyHoc(models.Model):
    """Model trung gian, thể hiện việc một sinh viên đăng ký một lớp học."""
    sinh_vien = models.ForeignKey(SinhVien, on_delete=models.CASCADE, help_text="Sinh viên thực hiện đăng ký.")
    lop_hoc = models.ForeignKey(LopHoc, on_delete=models.CASCADE, help_text="Lớp học được sinh viên đăng ký.")
    ngay_dang_ky = models.DateTimeField(auto_now_add=True, verbose_name="Ngày đăng ký", help_text="Ngày và giờ sinh viên thực hiện đăng ký.")
    diem_cuoi_ky = models.FloatField(null=True, blank=True, verbose_name="Điểm cuối kỳ", help_text="Điểm tổng kết cuối kỳ của sinh viên cho lớp học này (có thể nhập sau).")

    class Meta:
        verbose_name = "Đăng ký học"
        verbose_name_plural = "Danh sách Đăng ký học"
        unique_together = ('sinh_vien', 'lop_hoc')

    def __str__(self):
        return f"{self.sinh_vien} đã đăng ký lớp {self.lop_hoc}"


# ## 5. Model Quản lý Buổi học (⭐️ BẢNG MỚI)
# ------------------------------------
class BuoiHoc(models.Model):
    """Lưu trữ thông tin về một buổi học cụ thể của một lớp học."""
    lop_hoc = models.ForeignKey(LopHoc, on_delete=models.CASCADE, related_name='cac_buoi_hoc', verbose_name="Lớp học", help_text="Lớp học mà buổi học này thuộc về.")
    ngay_dien_ra = models.DateField(verbose_name="Ngày diễn ra", help_text="Ngày thực tế diễn ra buổi học.")
    tieu_de = models.CharField(max_length=255, verbose_name="Tiêu đề/Nội dung buổi học", help_text="Tiêu đề hoặc nội dung chính của buổi học, ví dụ: 'Chương 1: Giới thiệu'.")
    mo_ta = models.TextField(blank=True, null=True, verbose_name="Mô tả chi tiết", help_text="Mô tả chi tiết hơn về nội dung buổi học (không bắt buộc).")
    da_hoan_thanh = models.BooleanField(default=False, verbose_name="Đã điểm danh xong", help_text="Đánh dấu nếu buổi học đã được điểm danh xong.")

    class Meta:
        verbose_name = "Buổi học"
        verbose_name_plural = "Quản lý Buổi học"
        unique_together = ('lop_hoc', 'ngay_dien_ra', 'tieu_de')
        ordering = ['ngay_dien_ra']

    def __str__(self):
        return f"{self.lop_hoc.ten_lop} - Buổi {self.ngay_dien_ra.strftime('%d/%m/%Y')}"


# ## 6. Model Quản lý Điểm danh (✏️ ĐÃ CẬP NHẬT)
# -----------------------------------
class DiemDanh(models.Model):
    """Ghi lại trạng thái điểm danh của một sinh viên trong một buổi học cụ thể."""
    TRANG_THAI_CHOICES = [
        ('present', 'Có mặt'),
        ('absent', 'Vắng mặt'),
        ('late', 'Đi muộn'),
        ('excused', 'Vắng có phép'),
    ]

    # Liên kết trực tiếp với buổi học cụ thể thay vì ngày và lớp riêng lẻ
    buoi_hoc = models.ForeignKey(BuoiHoc, on_delete=models.CASCADE, related_name='diem_danh_sinh_vien', verbose_name="Buổi học", help_text="Buổi học mà việc điểm danh này được thực hiện.")
    sinh_vien = models.ForeignKey(SinhVien, on_delete=models.CASCADE, verbose_name="Sinh viên", help_text="Sinh viên được điểm danh.")
    trang_thai = models.CharField(max_length=10, choices=TRANG_THAI_CHOICES, default='present', verbose_name="Trạng thái", help_text="Trạng thái điểm danh của sinh viên (có mặt, vắng, đi muộn...).")
    ghi_chu = models.TextField(blank=True, null=True, verbose_name="Ghi chú", help_text="Ghi chú thêm nếu có, ví dụ: 'Lý do vắng', 'Vào lớp lúc 8h15'.")

    class Meta:
        verbose_name = "Lượt điểm danh"
        verbose_name_plural = "Quản lý Điểm danh"
        # Đảm bảo một sinh viên chỉ có một bản ghi điểm danh trong một buổi học
        unique_together = ('buoi_hoc', 'sinh_vien')

    def __str__(self):
        return f"Điểm danh {self.sinh_vien} - {self.buoi_hoc}"