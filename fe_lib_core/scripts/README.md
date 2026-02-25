# Scripts Hướng Dẫn

Thư mục này chứa các script tiện ích để tạo và xóa template usertask component.

## 📋 Mục Lục

- [Tạo Template Usertask](#tạo-template-usertask)
- [Xóa Template Usertask](#xóa-template-usertask)
- [Cấu Trúc Template](#cấu-trúc-template)

## 🚀 Tạo Template Usertask

Tạo một template usertask component mới với cấu trúc đầy đủ.

### Cú pháp

```bash
npm run generate:usertask -- <usertask-name>
```

### Ví dụ

```bash
npm run generate:usertask -- customer
npm run generate:usertask -- demo
npm run generate:usertask -- user-task
```

### Yêu cầu

- Tên usertask phải ở dạng **kebab-case** (chữ thường, có thể có dấu gạch ngang)
- Ví dụ hợp lệ: `customer`, `demo`, `user-task`, `my-component`
- Ví dụ không hợp lệ: `Customer`, `user_task`, `userTask`

### Chức năng

Script sẽ tự động:

1. ✅ Tạo cấu trúc thư mục:

   ```
   src/components/[usertask-name]/
   ├── edit/                    (thư mục trống)
   ├── info/
   │   ├── [usertask-name]-info.component.ts
   │   ├── [usertask-name]-info.component.html
   │   └── init/
   │       ├── [usertask-name]-init.component.ts
   │       └── [usertask-name]-init.component.html
   ├── register/
   │   ├── approve/
   │   │   ├── [usertask-name]-register-approve.component.ts
   │   │   └── [usertask-name]-register-approve.component.html
   │   └── edit/
   │       ├── [usertask-name]-register-edit.component.ts
   │       └── [usertask-name]-register-edit.component.html
   ├── shared/                  (thư mục trống)
   └── [usertask-name].routes.ts
   ```

2. ✅ Tạo các component với template sẵn có:
   - Info component: Component hiển thị danh sách, chuyển sang route init thay vì mở dialog
   - Init component: Component khởi tạo với tabs (có thể thêm tab tùy chỉnh), tự lấy dữ liệu từ URL nếu cần
   - Register Approve component: Component phê duyệt với tabs, đọc `taskId` từ URL, điều hướng về inbox sau khi xử lý
   - Register Edit component: Component chỉnh sửa với tabs, đọc `taskId` từ URL, điều hướng về inbox sau khi xử lý
   - Routes file: Định nghĩa route cha và các route con tương ứng

3. ✅ Tự động cập nhật `app.routes.ts`:
   - Thêm import statement
   - Thêm routes vào mảng routes

## 🗑️ Xóa Template Usertask

Xóa một template usertask component đã tạo.

### Cú pháp

```bash
npm run delete:usertask -- <usertask-name>
```

### Ví dụ

```bash
npm run delete:usertask -- customer
npm run delete:usertask -- demo
```

### Cảnh báo

⚠️ **Lưu ý quan trọng:**

- Script sẽ xóa **toàn bộ** thư mục `src/components/[usertask-name]`
- Script sẽ tự động xóa routes khỏi `app.routes.ts`
- Hành động này **không thể hoàn tác**
- Script sẽ đợi 3 giây trước khi xóa để bạn có thể hủy (Ctrl+C)

### Chức năng

Script sẽ tự động:

1. ✅ Xóa thư mục `src/components/[usertask-name]` và tất cả nội dung bên trong
2. ✅ Xóa import statement khỏi `app.routes.ts`
3. ✅ Xóa routes khỏi mảng routes trong `app.routes.ts`

## 📁 Cấu Trúc Template

### Info Component

Component hiển thị danh sách với cấu trúc cơ bản, cần bổ sung logic tìm kiếm và hiển thị.

### Init Component

Component khởi tạo với:

- **Tabs**: Có thể thêm tab tùy chỉnh ở đầu, tab "Hồ sơ đính kèm" luôn ở cuối (ID: 999)
- **Form**: FormGroup cơ bản, cần bổ sung form controls
- **Task Attachments**: Component đính kèm file

### Register Approve Component

Component phê duyệt với:

- **Tabs**: Có thể thêm tab tùy chỉnh ở đầu
- **Tab "Hồ sơ đính kèm"**: ID 998 (chỉ đọc)
- **Tab "Lưu vết tác vụ"**: ID 999
- **Actions**: Phê duyệt, Từ chối, Quay lại

### Register Edit Component

Component chỉnh sửa với:

- **Tabs**: Có thể thêm tab tùy chỉnh ở đầu
- **Tab "Hồ sơ đính kèm"**: ID 998 (có thể chỉnh sửa)
- **Tab "Lưu vết tác vụ"**: ID 999
- **Actions**: Hoàn thành, Quay lại

### Routes File

File định nghĩa:

- Route cha: `path: '[usertask-name]'`
- Các route con:
  - `info` → `[usertask-name]-info.component`
  - `init` → `[usertask-name]-init.component`
  - `register/approve` → `[usertask-name]-register-approve.component`
  - `register/edit` → `[usertask-name]-register-edit.component`
- Routes array: Mảng routes để import vào `app.routes.ts`

## 💡 Lưu Ý

1. **Tên usertask**: Luôn sử dụng kebab-case (ví dụ: `customer`, `user-task`)
2. **Tab IDs**:
   - Tab tùy chỉnh: Sử dụng ID từ 0 trở lên
   - Tab "Hồ sơ đính kèm": ID 998 (approve/edit) hoặc 999 (init)
   - Tab "Lưu vết tác vụ": ID 999 (approve/edit)
3. **Routes**: Script tự động thêm vào `app.routes.ts`, nhưng bạn cần kiểm tra lại sau khi tạo
4. **Customization**: Tất cả component đều có TODO comments bằng tiếng Việt để hướng dẫn bổ sung logic

## 🔧 Troubleshooting

### Lỗi: "Directory already exists"

- Thư mục đã tồn tại, hãy xóa thủ công hoặc sử dụng script delete

### Lỗi: "Could not update app.routes.ts"

- Kiểm tra quyền ghi file
- Kiểm tra cấu trúc file `app.routes.ts` có đúng format không
- Thêm routes thủ công nếu cần

### Routes không được thêm vào app.routes.ts

- Kiểm tra console log để xem có lỗi gì không
- Thêm routes thủ công theo hướng dẫn trong console

## 📝 Ví Dụ Hoàn Chỉnh

```bash
# Tạo template mới
npm run generate:usertask -- customer

# Kiểm tra files đã tạo
ls src/components/customer/

# Xóa template (nếu cần)
npm run delete:usertask -- customer
```
