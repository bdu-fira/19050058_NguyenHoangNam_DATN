from django.urls import reverse
from rest_framework import serializers
from .models import SinhVien, MonHoc, LopHoc, DangKyHoc, BuoiHoc, DiemDanh
from django.contrib.auth.models import User


# Serializer cho User (Giảng viên)
class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'first_name', 'last_name']


# Serializer cho các model chính
class SinhVienSerializer(serializers.ModelSerializer):
    class Meta:
        model = SinhVien
        fields = '__all__'


class MonHocSerializer(serializers.ModelSerializer):
    class Meta:
        model = MonHoc
        fields = '__all__'


from rest_framework import serializers
from .models import SinhVien, MonHoc, LopHoc, DangKyHoc, BuoiHoc, DiemDanh
from django.contrib.auth.models import User


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'first_name', 'last_name', 'email']


class SinhVienSerializer(serializers.ModelSerializer):
    class Meta:
        model = SinhVien
        fields = '__all__'


class MonHocSerializer(serializers.ModelSerializer):
    class Meta:
        model = MonHoc
        fields = '__all__'


class LopHocSerializer(serializers.ModelSerializer):
    # Hiển thị tên môn học và tên giảng viên thay vì chỉ ID
    mon_hoc = MonHocSerializer(read_only=True)
    giang_vien = UserSerializer(read_only=True)

    class Meta:
        model = LopHoc
        fields = ['id', 'ma_lop', 'ten_lop', 'mon_hoc', 'giang_vien', 'hoc_ky', 'nam_hoc']


class DangKyHocSerializer(serializers.ModelSerializer):
    sinh_vien = SinhVienSerializer(read_only=True)
    lop_hoc = LopHocSerializer(read_only=True)

    class Meta:
        model = DangKyHoc
        fields = '__all__'


class DiemDanhSerializer(serializers.ModelSerializer):
    class Meta:
        model = DiemDanh
        fields = '__all__'


class BuoiHocSerializer(serializers.ModelSerializer):
    # Thêm các trường đếm số lượng sinh viên theo trạng thái điểm danh
    so_luong_co_mat = serializers.IntegerField(read_only=True)
    so_luong_vang_mat = serializers.IntegerField(read_only=True)
    so_luong_di_muon = serializers.IntegerField(read_only=True)
    so_luong_co_phep = serializers.IntegerField(read_only=True)

    class Meta:
        model = BuoiHoc
        fields = ['id', 'lop_hoc', 'ngay_dien_ra', 'tieu_de', 'mo_ta', 'da_hoan_thanh',
                  'so_luong_co_mat', 'so_luong_vang_mat', 'so_luong_di_muon', 'so_luong_co_phep']


class DiemDanhChiTietSerializer(serializers.ModelSerializer):
    """Serializer chi tiết cho một lượt điểm danh, bao gồm thông tin sinh viên."""
    sinh_vien = SinhVienSerializer(read_only=True)

    class Meta:
        model = DiemDanh
        fields = ['id', 'sinh_vien', 'trang_thai', 'ghi_chu']


class ThongKeLopHocSerializer(serializers.Serializer):
    """
    Serializer cho dữ liệu thống kê của sinh viên trong một lớp học.
    """
    # Đổi tên field để khớp với annotate trong ViewSet
    buoi_hoc__lop_hoc = serializers.IntegerField(source='buoi_hoc__lop_hoc')
    buoi_hoc__lop_hoc__mon_hoc__ten_mh = serializers.CharField(source='buoi_hoc__lop_hoc__mon_hoc__ten_mh')
    so_buoi_co_mat = serializers.IntegerField()
    so_buoi_vang_mat = serializers.IntegerField()
    so_buoi_di_muon = serializers.IntegerField()

    def to_representation(self, instance):
        """
        Chuyển đổi output để có cấu trúc JSON đẹp hơn.
        """
        return {
            "lop_hoc_id": instance['buoi_hoc__lop_hoc'],
            "ten_mon_hoc": instance['buoi_hoc__lop_hoc__mon_hoc__ten_mh'],
            "so_buoi_co_mat": instance['so_buoi_co_mat'],
            "so_buoi_vang_mat": instance['so_buoi_vang_mat'],
            "so_buoi_di_muon": instance['so_buoi_di_muon']
        }


class AttendanceMarkSerializer(serializers.Serializer):
    """
    Serializer for validating the data sent by a student to mark attendance.
    """
    ma_sv = serializers.CharField(max_length=20)
    code = serializers.CharField(max_length=6)

    def validate_code(self, value):
        """Check that the code is exactly 6 digits."""
        if not value.isdigit() or len(value) != 6:
            raise serializers.ValidationError("Code must be a 6-digit number.")
        return value


