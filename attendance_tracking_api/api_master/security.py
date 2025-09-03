import base64
import hashlib
import time
from datetime import datetime, timezone, timedelta

from django.conf import settings
import hmac as secrets

# Lớp SessionCipher gốc được giữ nguyên
class SessionCipher:
    # ... (Nội dung gốc của SessionCipher không thay đổi)
    pass

# --- Lớp quản lý token điểm danh ĐÃ ĐƯỢC VIẾT LẠI HOÀN TOÀN --- #
class AttendanceTokenManager:
    """
    Xử lý việc tạo và xác thực mã điểm danh tần suất cao.
    """
    ATTENDANCE_SECRET_KEY = settings.SECRET_KEY + "-attendance-secret"
    # Giới hạn tần suất tối đa có thể xác thực để tránh tấn công
    MAX_FREQUENCY_PER_SECOND = 60
    # Cửa sổ thời gian (giây) mà mã vẫn được coi là hợp lệ khi xác thực
    VERIFICATION_WINDOW_SECONDS = 15

    @classmethod
    def _generate_code(cls, buoi_hoc_id: int, timestamp_sec: int, nonce: int) -> str:
        """
        Tạo mã 6 chữ số cho một giây và một nonce cụ thể.
        Nonce đảm bảo các mã trong cùng một giây là duy nhất.
        """
        message = f"{buoi_hoc_id}:{timestamp_sec}:{nonce}"
        digest = hashlib.sha256(
            (cls.ATTENDANCE_SECRET_KEY + message).encode('utf-8')
        ).hexdigest()
        code = str(int(digest, 16) % 1000000).zfill(6)
        return code

    @classmethod
    def generate_attendance_codes(cls, buoi_hoc_id: int, codes_per_second: int = 3, duration_seconds: int = 300) -> list:
        """
        Tạo mã với tần suất `codes_per_second` trong khoảng thời gian `duration_seconds`.
        Các mã này có tính tất định (deterministic) cho mỗi giây.
        """
        if not (isinstance(codes_per_second, int) and 0 < codes_per_second <= cls.MAX_FREQUENCY_PER_SECOND):
            raise ValueError(f"Tần suất mã phải là số nguyên từ 1 đến {cls.MAX_FREQUENCY_PER_SECOND}.")
        if not (isinstance(duration_seconds, int) and duration_seconds > 0):
            raise ValueError("Thời gian tạo mã phải là một số nguyên dương.")

        codes_list = []
        # Lấy thời điểm bắt đầu của giây hiện tại trên đồng hồ hệ thống
        current_second_start_ts = int(time.time())
        time_increment = 1.0 / codes_per_second

        # Lặp qua tổng số giây cần tạo mã
        for s_offset in range(duration_seconds):
            # Giây mục tiêu mà chúng ta đang tạo mã
            target_second = current_second_start_ts + s_offset
            
            # Với mỗi giây, tạo ra một số lượng mã cố định
            for nonce in range(codes_per_second):
                # Mã được tạo ra có tính tất định dựa trên giây và nonce
                code = cls._generate_code(buoi_hoc_id, target_second, nonce)
                
                # Dấu thời gian trong response cũng có tính tất định
                precise_timestamp_val = target_second + (nonce * time_increment)
                iso_timestamp = datetime.fromtimestamp(precise_timestamp_val, tz=timezone.utc).isoformat(timespec='milliseconds')

                codes_list.append({"timestamp": iso_timestamp, "code": code})
        
        return codes_list

    @classmethod
    def verify_attendance_code(cls, buoi_hoc_id: int, code: str) -> bool:
        """
        Xác thực mã bằng cách quét ngược lại một khoảng thời gian ngắn.
        """
        current_time = int(time.time())

        # Quét các giây gần đây
        for i in range(cls.VERIFICATION_WINDOW_SECONDS):
            timestamp_to_check = current_time - i
            # Trong mỗi giây, phải thử tất cả các nonce có thể có
            for nonce in range(cls.MAX_FREQUENCY_PER_SECOND):
                expected_code = cls._generate_code(buoi_hoc_id, timestamp_to_check, nonce)
                if code == expected_code:
                    return True
        return False

