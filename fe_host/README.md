# EPAS Host

Ứng dụng host chính của dự án EPAS, quản lý và load các remote applications (fe_common, fe_statistical).

## Cài đặt

```bash
npm install
```

## Chạy ứng dụng

Chạy file `run.bat` để khởi động host và các remote:

```bash
run.bat
```

Ứng dụng sẽ chạy tại: `http://localhost:4200`

## Cập nhật thư viện @epas/core

Khi cần cập nhật thư viện `@epas/core` từ npm:

```bash
npm i @epas/core@latest
```

Xem thêm: [https://www.npmjs.com/package/@epas/core](https://www.npmjs.com/package/@epas/core)

## Build

```bash
ng build
```

Build artifacts sẽ được lưu trong thư mục `dist/`.
