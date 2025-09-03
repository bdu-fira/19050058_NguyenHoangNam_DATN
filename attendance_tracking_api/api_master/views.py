from django.contrib.auth.models import User
from rest_framework import viewsets, status
from rest_framework.response import Response
from rest_framework.authtoken.models import Token
from rest_framework.authtoken.serializers import AuthTokenSerializer
from rest_framework.permissions import AllowAny, IsAuthenticated
from django.db.models import Count, Q

from .models import SinhVien, MonHoc, LopHoc, DangKyHoc, BuoiHoc, DiemDanh
from .serializers import (
    ThongKeLopHocSerializer,
    SinhVienSerializer, MonHocSerializer, LopHocSerializer,
    DangKyHocSerializer, BuoiHocSerializer, DiemDanhSerializer, DiemDanhChiTietSerializer, UserSerializer,
    AttendanceMarkSerializer
)
from .security import AttendanceTokenManager


class UserViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = User.objects.all()
    serializer_class = UserSerializer


class SinhVienViewSet(viewsets.ModelViewSet):
    queryset = SinhVien.objects.all()
    serializer_class = SinhVienSerializer


class MonHocViewSet(viewsets.ModelViewSet):
    queryset = MonHoc.objects.all()
    serializer_class = MonHocSerializer


class LopHocViewSet(viewsets.ModelViewSet):
    queryset = LopHoc.objects.all().select_related('mon_hoc', 'giang_vien')
    serializer_class = LopHocSerializer


class DiemDanhViewSet(viewsets.ModelViewSet):
    queryset = DiemDanh.objects.all()
    serializer_class = DiemDanhSerializer


class DangKyHocViewSet(viewsets.ModelViewSet):
    queryset = DangKyHoc.objects.all()
    serializer_class = DangKyHocSerializer


class BuoiHocViewSet(viewsets.ModelViewSet):
    serializer_class = BuoiHocSerializer

    def get_queryset(self):
        queryset = BuoiHoc.objects.all().annotate(
            so_luong_co_mat=Count('diem_danh_sinh_vien', filter=Q(diem_danh_sinh_vien__trang_thai='present')),
            so_luong_vang_mat=Count('diem_danh_sinh_vien', filter=Q(diem_danh_sinh_vien__trang_thai='absent')),
            so_luong_di_muon=Count('diem_danh_sinh_vien', filter=Q(diem_danh_sinh_vien__trang_thai='late')),
            so_luong_co_phep=Count('diem_danh_sinh_vien', filter=Q(diem_danh_sinh_vien__trang_thai='excused'))
        )
        return queryset

    def get_serializer_context(self):
        context = super().get_serializer_context()
        context.update({"request": self.request})
        return context


class DiemDanhTheoBuoiHocViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = DiemDanhChiTietSerializer

    def get_queryset(self):
        buoi_hoc_pk = self.kwargs['buoi_hoc_pk']
        return DiemDanh.objects.filter(buoi_hoc__pk=buoi_hoc_pk)


class GenerateCodesViewSet(viewsets.ViewSet):
    """
    (Giảng viên) Lấy danh sách các mã điểm danh cho một buổi học.
    """
    permission_classes = [IsAuthenticated]

    def list(self, request, buoi_hoc_pk=None):
        """
        Trả về danh sách mã điểm danh tần suất cao.
        Có thể điều khiển bằng query params: `freq` (mã/giây) và `duration` (tổng số giây).
        URL: GET /api/buoihoc/{buoi_hoc_pk}/generate-codes/?freq=5&duration=180
        """
        try:
            buoi_hoc = BuoiHoc.objects.get(pk=buoi_hoc_pk)
        except BuoiHoc.DoesNotExist:
            return Response({"error": "Buổi học không tồn tại."}, status=status.HTTP_404_NOT_FOUND)

        # Lấy tham số từ query params với giá trị mặc định
        try:
            freq = int(request.query_params.get('freq', 3))
            duration = int(request.query_params.get('duration', 300))
        except (ValueError, TypeError):
            freq = 3
            duration = 300

        # TODO: Add permission check to ensure request.user is the lecturer of this class
        try:
            codes = AttendanceTokenManager.generate_attendance_codes(
                buoi_hoc_id=buoi_hoc.id,
                codes_per_second=20,
                duration_seconds=duration
            )
        except ValueError as e:
            return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)
        
        return Response(codes)


class MarkAttendanceViewSet(viewsets.ViewSet):
    """
    (Sinh viên) Gửi danh sách thông tin để điểm danh.
    URL: POST /api/mark-attendance/
    """
    permission_classes = [AllowAny]

    def create(self, request):
        """
        Xử lý điểm danh cho một danh sách các đối tượng gửi lên.
        Điểm danh được xác nhận nếu có ít nhất 3 mã code hợp lệ.
        Body: [
            {
                "timestamp": "2025-08-18T15:30:10.850Z",
                "actualTime": "2025-08-18T15:30:10.895Z",
                "sessionCode": "75",
                "studentId": "B20DCCN004",
                "code": "114143"
            },
            ...
        ]
        """
        attendance_data_list = request.data
        if not isinstance(attendance_data_list, list):
            return Response({"error": "Dữ liệu gửi lên phải là một danh sách (array)."}, status=status.HTTP_400_BAD_REQUEST)

        valid_attendances = []
        for item in attendance_data_list:
            session_code = item.get('sessionCode')
            code = item.get('code')

            # Chỉ kiểm tra code và sessionCode, bỏ qua các trường khác trong item
            if not session_code or not code:
                continue

            try:
                # verify_attendance_code sẽ kiểm tra mã dựa trên sessionCode và thời gian hiện tại
                is_valid = AttendanceTokenManager.verify_attendance_code(int(session_code), str(code))
                if is_valid:
                    valid_attendances.append(item)
            except (ValueError, TypeError):
                # Bỏ qua nếu session_code không phải là số
                continue

        if len(valid_attendances) < 3:
            return Response({
                "error": "Không đủ số lượng mã hợp lệ để xác nhận điểm danh.",
                "valid_count": len(valid_attendances),
                "required_count": 3
            }, status=status.HTTP_400_BAD_REQUEST)

        # Ghi nhận điểm danh cho các sinh viên có mã hợp lệ
        successful_saves = 0
        errors = []
        
        # Lấy danh sách studentId duy nhất từ các lần điểm danh hợp lệ
        processed_students = set()

        for item in valid_attendances:
            student_id = item.get('studentId')
            session_code = item.get('sessionCode')

            if not student_id or student_id in processed_students:
                continue

            try:
                buoi_hoc = BuoiHoc.objects.get(pk=int(session_code))
                sinh_vien = SinhVien.objects.get(ma_sv=student_id)

                is_enrolled = DangKyHoc.objects.filter(lop_hoc=buoi_hoc.lop_hoc, sinh_vien=sinh_vien).exists()
                if not is_enrolled:
                    errors.append(f"Sinh viên {student_id} không thuộc lớp học của buổi học {session_code}.")
                    continue

                _, created = DiemDanh.objects.get_or_create(
                    buoi_hoc=buoi_hoc,
                    sinh_vien=sinh_vien,
                    defaults={'trang_thai': 'present', 'ghi_chu': 'Điểm danh qua API theo nhóm'}
                )
                
                successful_saves += 1
                processed_students.add(student_id)

            except BuoiHoc.DoesNotExist:
                errors.append(f"Buổi học với mã {session_code} không tồn tại.")
            except SinhVien.DoesNotExist:
                errors.append(f"Sinh viên với mã {student_id} không tồn tại.")
            except Exception as e:
                errors.append(f"Lỗi khi xử lý sinh viên {student_id}: {str(e)}")

        return Response({
            "message": f"Điểm danh hoàn tất. Ghi nhận thành công cho {successful_saves} sinh viên.",
            "valid_codes_received": len(valid_attendances),
            "successful_saves": successful_saves,
            "errors": errors
        }, status=status.HTTP_200_OK)


class LoginViewSet(viewsets.GenericViewSet):
    serializer_class = AuthTokenSerializer
    permission_classes = [AllowAny]

    def create(self, request):
        serializer = self.serializer_class(data=request.data, context={'request': request})
        serializer.is_valid(raise_exception=True)
        user = serializer.validated_data['user']
        token, created = Token.objects.get_or_create(user=user)
        return Response({'token': token.key}, status=status.HTTP_200_OK)