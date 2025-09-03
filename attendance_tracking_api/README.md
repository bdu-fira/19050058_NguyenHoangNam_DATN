# Attendance Tracking API

## Giới thiệu

Dự án này là một hệ thống API được xây dựng bằng Django và Django Rest Framework, cung cấp các chức năng để quản lý và theo dõi việc điểm danh của sinh viên trong các lớp học. 

Điểm nổi bật của dự án là tính năng điểm danh bằng mã code thay đổi theo thời gian, giúp tăng tính bảo mật và đảm bảo sinh viên phải có mặt tại lớp để thực hiện điểm danh.

## Cài đặt và Chạy dự án

Thực hiện các bước sau để cài đặt và chạy dự án trên máy của bạn.

### 1. Yêu cầu

- Python 3.8 trở lên
- `pip` (trình quản lý gói của Python)

### 2. Cài đặt

<details>
<summary><b>Hướng dẫn cho Windows (CMD)</b></summary>

```cmd
:: 2. Tạo môi trường ảo (virtual environment)
python -m venv .venv

:: 3. Kích hoạt môi trường ảo
.venv\Scripts\activate

:: 4. Cài đặt các gói phụ thuộc
pip install -r requirements.txt

:: 5. Chạy migration để tạo các bảng trong cơ sở dữ liệu
python manage.py migrate

:: 6. Tạo một tài khoản admin (superuser)
python manage.py createsuperuser
```

</details>

<details>
<summary><b>Hướng dẫn cho macOS/Linux (Bash)</b></summary>

```bash
# 2. Tạo môi trường ảo (virtual environment)
python3 -m venv .venv

# 3. Kích hoạt môi trường ảo
source .venv/bin/activate

# 4. Cài đặt các gói phụ thuộc
pip install -r requirements.txt

# 5. Chạy migration để tạo các bảng trong cơ sở dữ liệu
python manage.py migrate

# 6. Tạo một tài khoản admin (superuser)
python manage.py createsuperuser
```

</details>

### 3. Chạy Server

Sau khi cài đặt hoàn tất, chạy lệnh sau để khởi động server phát triển:

<details>
<summary><b>Windows (CMD)</b></summary>

```cmd
python manage.py runserver
```

</details>

<details>
<summary><b>macOS/Linux (Bash)</b></summary>

```bash
python manage.py runserver
```

</details>

API server sẽ chạy tại địa chỉ `http://127.0.0.1:8000`.

## Hướng dẫn sử dụng API

### Xác thực (Authentication)

- Hầu hết các API (trừ API điểm danh của sinh viên và API login) đều yêu cầu xác thực bằng Token.
- Để lấy token, hãy gọi API `POST /api/login/` với `username` và `password` của một `User` (ví dụ: tài khoản giảng viên bạn đã tạo).
- Gắn Token nhận được vào Header của các request tiếp theo dưới dạng `Authorization: Token <your_token>`.

### Luồng Điểm Danh

Đây là luồng chính cho chức năng điểm danh bằng mã code.

#### 1. Lấy mã điểm danh (Dành cho Giảng viên)

Giảng viên sử dụng API này để lấy một bộ mã điểm danh cho buổi học hiện tại. Các mã này sẽ được hiển thị trên màn hình (ví dụ dưới dạng QR code) để sinh viên quét.

- **URL** : `GET /api/buoihoc/{buoi_hoc_id}/generate-codes/`
- **Method** : `GET`
- **Authentication** : Yêu cầu Token của giảng viên.
- **Path Params** :
  - `buoi_hoc_id` (bắt buộc): ID của buổi học cần tạo mã.

- **Ví dụ Response (200 OK)**:

```json
[
    {
        "code": "483195",
        "valid_from_timestamp": 1678886400,
        "valid_until_timestamp": 1678886459
    },
    {
        "code": "921047",
        "valid_from_timestamp": 1678886460,
        "valid_until_timestamp": 1678886519
    }
]
```

#### 2. Thực hiện điểm danh (Dành cho Sinh viên)

Sau khi có được mã code từ giảng viên, ứng dụng của sinh viên sẽ gọi API này để ghi nhận điểm danh.

- **URL** : `POST /api/buoihoc/{buoi_hoc_id}/mark-attendance/`
- **Method** : `POST`
- **Authentication** : Không yêu cầu.

- **Ví dụ Request Body**:

```json
{
    "ma_sv": "2001200001",
    "code": "483195"
}
```

- **Ví dụ Responses**:

  - **Thành công (201 Created)**
    ```json
    {
        "message": "Điểm danh thành công cho sinh viên 2001200001."
    }
    ```

  - **Mã không hợp lệ (400 Bad Request)**
    ```json
    {
        "error": "Mã điểm danh không hợp lệ hoặc đã hết hạn."
    }
    ```

## Sử dụng Postman

Để thuận tiện cho việc kiểm thử API, dự án có đi kèm file `postman_collection.json`.

1.  Mở Postman và chọn **Import**.
2.  Chọn file `postman_collection.json` trong thư mục gốc của dự án.
3.  Một collection mới tên là **Attendance Tracking API** sẽ xuất hiện.
4.  Vào phần **Variables** của collection để chỉnh sửa `baseUrl` nếu cần.
5.  Thực hiện request **Login** trong thư mục `1. Authentication` để lấy token. Script đã được cài đặt để tự động lưu token cho các request sau.
6.  Làm theo các request trong các thư mục còn lại để kiểm tra toàn bộ luồng hoạt động.