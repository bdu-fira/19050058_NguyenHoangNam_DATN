# api_master/urls.py

from django.urls import path, include
# ✅ Chỉ import router từ một nguồn duy nhất là rest_framework_nested
from rest_framework_nested import routers
from rest_framework.authtoken import views as authtoken_views
from . import views

# ✅ Khởi tạo router cha từ rest_framework_nested
router = routers.DefaultRouter()
router.register(r'sinhvien', views.SinhVienViewSet)
router.register(r'monhoc', views.MonHocViewSet)
router.register(r'lophoc', views.LopHocViewSet)
router.register(r'buoihoc', views.BuoiHocViewSet, basename='buoihoc')
router.register(r'diemdanh', views.DiemDanhViewSet)
router.register(r'dangkyhoc', views.DangKyHocViewSet)
router.register(r'users', views.UserViewSet)
router.register(r'login', views.LoginViewSet, basename='login')
router.register(r'mark-attendance', views.MarkAttendanceViewSet, basename='mark-attendance')

# ✅ Khởi tạo router con lồng vào router cha ở trên
buoihoc_router = routers.NestedDefaultRouter(router, r'buoihoc', lookup='buoi_hoc')
buoihoc_router.register(r'diemdanh', views.DiemDanhTheoBuoiHocViewSet, basename='buoihoc-diemdanh')
# Thêm 2 ViewSet mới cho việc tạo code và điểm danh
buoihoc_router.register(r'generate-codes', views.GenerateCodesViewSet, basename='buoihoc-generate-codes')



# Kết hợp các URL
urlpatterns = [
    path('', include(router.urls)),
    # ✅ Thêm dòng này để router lồng nhau có hiệu lực
    path('', include(buoihoc_router.urls)),

]