import random
from datetime import date, timedelta

from django.core.management.base import BaseCommand
from faker import Faker

# Import các model của bạn
from api_master.models import User, SinhVien, MonHoc, LopHoc, DangKyHoc, BuoiHoc, DiemDanh


# Đổi 'your_app' thành tên app của bạn, ví dụ: 'api_master'

class Command(BaseCommand):
    help = 'Tạo dữ liệu ảo cho cơ sở dữ liệu'

    def handle(self, *args, **options):
        # Khởi tạo Faker để sử dụng tiếng Việt
        faker = Faker('vi_VN')

        self.stdout.write(self.style.SUCCESS('Bắt đầu quá trình tạo dữ liệu ảo...'))

        # --- Dọn dẹp dữ liệu cũ ---pip install Faker
        self.stdout.write('Đang dọn dẹp dữ liệu cũ...')
        DiemDanh.objects.all().delete()
        BuoiHoc.objects.all().delete()
        DangKyHoc.objects.all().delete()
        LopHoc.objects.all().delete()
        MonHoc.objects.all().delete()
        SinhVien.objects.all().delete()
        User.objects.filter(is_superuser=False).delete()  # Chỉ xóa user thường
        self.stdout.write(self.style.SUCCESS('Dọn dẹp hoàn tất.'))

        # --- Định nghĩa số lượng ---
        NUM_GIANG_VIEN = 5
        NUM_SINH_VIEN = 100
        NUM_LOP_HOC = 10
        BUOI_HOC_PER_LOP = 15

        # --- Tạo Giảng viên (Users) ---
        giang_viens = []
        for i in range(NUM_GIANG_VIEN):
            gv = User.objects.create_user(
                username=faker.user_name(),
                first_name=faker.first_name(),
                last_name=faker.last_name(),
                email=faker.email()
            )
            giang_viens.append(gv)
        self.stdout.write(self.style.SUCCESS(f'Đã tạo {NUM_GIANG_VIEN} giảng viên.'))

        # --- Tạo Sinh viên ---
        sinh_viens = []
        for i in range(NUM_SINH_VIEN):
            sv = SinhVien.objects.create(
                ma_sv=f'B20DCCN{i:03d}',
                ho_ten=faker.name(),
                ngay_sinh=faker.date_of_birth(minimum_age=18, maximum_age=25),
                email=faker.unique.email(),
                so_dien_thoai=faker.phone_number()
            )
            sinh_viens.append(sv)
        self.stdout.write(self.style.SUCCESS(f'Đã tạo {NUM_SINH_VIEN} sinh viên.'))

        # --- Tạo Môn học ---
        ten_mon_hoc_list = [
            "Lập trình Python", "Cơ sở dữ liệu", "Cấu trúc dữ liệu và giải thuật",
            "Mạng máy tính", "An toàn thông tin", "Trí tuệ nhân tạo",
            "Phát triển web", "Hệ điều hành"
        ]
        mon_hocs = []
        for i, ten_mh in enumerate(ten_mon_hoc_list):
            mh = MonHoc.objects.create(
                ma_mh=f'IT{i + 1:03d}',
                ten_mh=ten_mh,
                so_tin_chi=random.randint(2, 4)
            )
            mon_hocs.append(mh)
        self.stdout.write(self.style.SUCCESS(f'Đã tạo {len(mon_hocs)} môn học.'))

        # --- Tạo Lớp học ---
        lop_hocs = []
        for i in range(NUM_LOP_HOC):
            lh = LopHoc.objects.create(
                ma_lop=f'LTC{i + 1:03d}',
                ten_lop=f'Lớp {random.choice(mon_hocs).ten_mh} - Nhóm {i + 1}',
                mon_hoc=random.choice(mon_hocs),
                giang_vien=random.choice(giang_viens),
                hoc_ky='Học kỳ 1',
                nam_hoc='2024-2025'
            )
            lop_hocs.append(lh)
        self.stdout.write(self.style.SUCCESS(f'Đã tạo {NUM_LOP_HOC} lớp học.'))

        # --- Tạo Đăng ký học (Ghi danh sinh viên vào lớp) ---
        for lop_hoc in lop_hocs:
            # Mỗi lớp có từ 15 đến 30 sinh viên
            sv_cua_lop = random.sample(sinh_viens, k=random.randint(15, 30))
            for sv in sv_cua_lop:
                DangKyHoc.objects.create(
                    sinh_vien=sv,
                    lop_hoc=lop_hoc,
                    diem_cuoi_ky=round(random.uniform(4.0, 10.0), 1) if random.random() > 0.3 else None
                )
        self.stdout.write(self.style.SUCCESS('Đã ghi danh sinh viên vào các lớp học.'))

        # --- Tạo Buổi học và Điểm danh ---
        for lop_hoc in lop_hocs:
            for i in range(BUOI_HOC_PER_LOP):
                # Tạo buổi học
                buoi_hoc = BuoiHoc.objects.create(
                    lop_hoc=lop_hoc,
                    ngay_dien_ra=date(2024, 9, 1) + timedelta(days=i * 7),
                    tieu_de=f'Bài {i + 1}: {faker.sentence(nb_words=4)}',
                    da_hoan_thanh=True
                )
                # Với mỗi buổi học, tạo điểm danh cho các sinh viên của lớp đó
                sv_da_dang_ky = lop_hoc.sinh_vien.all()
                for sv in sv_da_dang_ky:
                    DiemDanh.objects.create(
                        buoi_hoc=buoi_hoc,
                        sinh_vien=sv,
                        trang_thai=random.choice(['present', 'absent', 'late', 'excused']),
                        ghi_chu=faker.sentence(nb_words=6) if random.random() < 0.1 else ''
                    )
        self.stdout.write(self.style.SUCCESS('Đã tạo các buổi học và dữ liệu điểm danh.'))
        self.stdout.write(self.style.SUCCESS('HOÀN THÀNH! Dữ liệu ảo đã được tạo thành công.'))