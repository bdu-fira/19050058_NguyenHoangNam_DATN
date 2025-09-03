from django.contrib import admin
from django.db.models import Count, Q
from .models import SinhVien, MonHoc, LopHoc, DangKyHoc, BuoiHoc, DiemDanh


# -----------------------------------------------------------------------------
# Admin cho các model cơ bản (SinhVien, MonHoc, DangKyHoc)
# -----------------------------------------------------------------------------

@admin.register(SinhVien)
class SinhVienAdmin(admin.ModelAdmin):
    list_display = ('ma_sv', 'ho_ten', 'ngay_sinh', 'email')
    search_fields = ('ma_sv', 'ho_ten', 'email')


@admin.register(MonHoc)
class MonHocAdmin(admin.ModelAdmin):
    list_display = ('ma_mh', 'ten_mh', 'so_tin_chi')
    search_fields = ('ma_mh', 'ten_mh')


@admin.register(DangKyHoc)
class DangKyHocAdmin(admin.ModelAdmin):
    list_display = ('sinh_vien', 'lop_hoc', 'ngay_dang_ky', 'diem_cuoi_ky')
    autocomplete_fields = ['sinh_vien', 'lop_hoc']


# -----------------------------------------------------------------------------
# Admin cho Lớp học (với inline để soạn Buổi học)
# -----------------------------------------------------------------------------

class BuoiHocInline(admin.TabularInline):
    model = BuoiHoc
    extra = 1
    fields = ('ngay_dien_ra', 'tieu_de', 'da_hoan_thanh')
    ordering = ('ngay_dien_ra',)
    show_change_link = True  # Cho phép bấm vào để sửa buổi học


@admin.register(LopHoc)
class LopHocAdmin(admin.ModelAdmin):
    list_display = ('ma_lop', 'ten_lop', 'mon_hoc', 'giang_vien', 'hoc_ky', 'nam_hoc')
    search_fields = ('ma_lop', 'ten_lop', 'mon_hoc__ten_mh')
    list_filter = ('hoc_ky', 'nam_hoc', 'giang_vien', 'mon_hoc')
    inlines = [BuoiHocInline]


# -----------------------------------------------------------------------------
# ⭐ Admin nâng cao cho Buổi học (với thống kê và bộ lọc)
# -----------------------------------------------------------------------------

class DiemDanhInline(admin.TabularInline):
    model = DiemDanh
    extra = 0
    fields = ('sinh_vien', 'trang_thai', 'ghi_chu')
    readonly_fields = ('sinh_vien',)
    can_delete = False

    def get_queryset(self, request):
        return super().get_queryset(request).order_by('sinh_vien__ho_ten')


@admin.register(BuoiHoc)
class BuoiHocAdmin(admin.ModelAdmin):
    # Các cột sẽ hiển thị trên danh sách
    list_display = (
        'ngay_dien_ra',
        'tieu_de',
        'lop_hoc',
        'tong_so_sinh_vien',  # Cột thống kê
        'so_luong_co_mat',  # Cột thống kê
        'so_luong_vang_mat',  # Cột thống kê
        'da_hoan_thanh'
    )

    # Bộ lọc bên tay phải
    list_filter = (
        'da_hoan_thanh',
        'lop_hoc__mon_hoc',  # ✅ Lọc buổi học theo Môn học
        'lop_hoc__giang_vien',
        'ngay_dien_ra'
    )

    search_fields = ('tieu_de', 'lop_hoc__ten_lop', 'lop_hoc__mon_hoc__ten_mh')
    inlines = [DiemDanhInline]

    def get_queryset(self, request):
        """
        Tối ưu hóa truy vấn bằng cách sử dụng annotate để đếm
        và select_related để giảm số lượng query.
        """
        queryset = super().get_queryset(request).select_related('lop_hoc')
        queryset = queryset.annotate(
            co_mat=Count('diem_danh_sinh_vien', filter=Q(diem_danh_sinh_vien__trang_thai='present')),
            vang_mat=Count('diem_danh_sinh_vien', filter=Q(diem_danh_sinh_vien__trang_thai='absent')),
        )
        return queryset

    def tong_so_sinh_vien(self, obj):
        """Hiển thị tổng số sinh viên của lớp học."""
        return obj.lop_hoc.sinh_vien.count()

    tong_so_sinh_vien.short_description = 'Sĩ số'  # Đặt tên cho cột

    def so_luong_co_mat(self, obj):
        """Hiển thị số lượng có mặt đã được tính toán bởi annotate."""
        return obj.co_mat

    so_luong_co_mat.short_description = 'Có mặt'  # Đặt tên cho cột

    def so_luong_vang_mat(self, obj):
        """Hiển thị số lượng vắng mặt đã được tính toán bởi annotate."""
        return obj.vang_mat

    so_luong_vang_mat.short_description = 'Vắng mặt'  # Đặt tên cho cột

    # Tự động tạo danh sách điểm danh khi tạo buổi học mới
    def save_formset(self, request, form, formset, change):
        if formset.model == DiemDanh and not change:
            instances = formset.save(commit=False)
            buoi_hoc = form.instance
            danh_sach_sv = buoi_hoc.lop_hoc.sinh_vien.all()
            for sv in danh_sach_sv:
                if not DiemDanh.objects.filter(buoi_hoc=buoi_hoc, sinh_vien=sv).exists():
                    DiemDanh.objects.create(buoi_hoc=buoi_hoc, sinh_vien=sv)
        super().save_formset(request, form, formset, change)


# Đăng ký riêng DiemDanh để có thể xem lại nếu cần
@admin.register(DiemDanh)
class DiemDanhAdmin(admin.ModelAdmin):
    list_display = ('buoi_hoc', 'sinh_vien', 'trang_thai')
    list_filter = ('trang_thai', 'buoi_hoc__lop_hoc__mon_hoc')
    autocomplete_fields = ['buoi_hoc', 'sinh_vien']
