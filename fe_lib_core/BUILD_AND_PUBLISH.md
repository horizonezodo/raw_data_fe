# Hướng dẫn Build & Publish `@epas/core`

Tài liệu này mô tả chi tiết các bước chuẩn bị, build và publish gói `@epas/core` lên npm.

## 1. Chuẩn bị môi trường

- Cài đặt Node.js (>= 18) và npm (>= 9).
- Bảo đảm đã cài dependencies:
  ```bash
  npm install
  ```
- Đăng nhập npm (nếu chưa):
  ```bash
  npm login
  ```
  hoặc cấu hình token:
  ```bash
  npm config set //registry.npmjs.org/:_authToken=<TOKEN>
  ```

## 2. Tăng phiên bản gói

Script `npm run release:core` (hoặc `npm run release`) sẽ tự động tăng `patch version` trước khi build/publish. Nếu muốn điều chỉnh thủ công (ví dụ tăng `minor` hoặc `major`), chỉnh sửa trực tiếp `package.json` trước khi chạy script, hoặc dùng tham số `--no-version` để bỏ qua bước tăng tự động.

## 3. Build thư viện

```bash
# Build thủ công:
npx ng build core

# Hoặc dùng script (mặc định tăng patch version, không publish):
npm run release:core -- --no-publish

# Nếu chỉ muốn build mà không tăng version:
npm run release:core -- --no-version --no-publish
```

Script sẽ build vào `dist/core/`.

## 4. Kiểm tra gói build

- Mở `dist/core/package.json` để xác nhận metadata (name, version, files, peerDependencies).
- Optionally, chạy thử cài đặt cục bộ:
  ```bash
  cd dist/core
  npm pack
  ```
  Sau đó cài vào một project demo bằng file `.tgz` vừa tạo để kiểm tra.

## 5. Publish lên npm

```bash
npm run release:core
```

Script thực hiện tuần tự:

1. Tăng patch version trong `package.json`.
2. `npx ng build core`.
3. `npm publish dist/core --access public`.

Tùy chọn:

- `npm run release:core -- --tag beta` để publish dưới tag khác.
- `npm run release:core -- --dry-run` để kiểm tra lệnh publish mà không đẩy lên npm.
- `npm run release:core -- --no-version` nếu không muốn script tự tăng patch.

Nếu cần publish thủ công với nhiều tham số đặc biệt, có thể chạy:

```bash
cd dist/core
npm publish --access public --tag <tag>
```

## 6. Sau khi publish

- Kiểm tra trang npm: `https://www.npmjs.com/package/@epas/core`.
- Tạo tag/git release tương ứng (nếu cần).
- Cập nhật tài liệu/ứng dụng sử dụng để chỉ ra phiên bản mới.

---

**Lưu ý:** Nếu publish thất bại vì trùng phiên bản, hãy tăng phiên bản trong `package.json` rồi build và publish lại.
