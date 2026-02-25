# Quy Tắc & Hướng Dẫn Code - FE Common

## Mục Lục

1. [Cấu Trúc Thư Mục](#cấu-trúc-thư-mục)
2. [Quy Tắc Tổ Chức Component](#quy-tắc-tổ-chức-component)
3. [Hướng Dẫn Tạo Component Mới](#hướng-dẫn-tạo-component-mới)
4. [Quy Tắc Export Component](#quy-tắc-export-component)
5. [Quy Tắc Tổ Chức Service](#quy-tắc-tổ-chức-service)
6. [Quy Tắc Tổ Chức Interface](#quy-tắc-tổ-chức-interface)
7. [Quy Tắc Tổ Chức Constants](#quy-tắc-tổ-chức-constants)
8. [Best Practices](#best-practices)

---

## Cấu Trúc Thư Mục

### Tổng Quan Cấu Trúc `src/`

```
src/
├── app/                    # App chính (routing, config)
│   ├── app.config.ts      # Cấu hình ứng dụng
│   ├── app.routes.ts      # Định nghĩa routes
│   ├── app.ts             # Component root
│   └── app.html           # Template root
│
├── components/             # Thư viện components dùng chung
│   ├── index.ts           # Export tất cả components
│   ├── users/             # Component quản lý users
│   ├── roles/             # Component quản lý roles
│   ├── clients/            # Component quản lý clients
│   └── ...                # Các components khác
│
├── services/               # Services xử lý business logic
│   ├── user.service.ts
│   ├── clients.service.ts
│   └── ...
│
├── interfaces/             # TypeScript interfaces/types
│   ├── user.interface.ts
│   ├── client.interface.ts
│   └── ...
│
├── constants/              # Các hằng số
│   ├── url.constant.ts
│   ├── path.constant.ts
│   └── ...
│
├── environments/           # Cấu hình môi trường
│   └── environment.ts
│
├── styles.scss             # Global styles
├── index.html              # HTML entry point
├── main.ts                 # Entry point
└── bootstrap.ts            # Bootstrap file
```

### Mô Tả Chi Tiết Các Folder

#### 1. `app/`

- **Mục đích**: Chứa các file cấu hình và routing của ứng dụng chính
- **Files**:
  - `app.config.ts`: Cấu hình providers, imports cho app
  - `app.routes.ts`: Định nghĩa các routes chính
  - `app.ts`: Component root của ứng dụng
  - `app.html`: Template của component root

#### 2. `components/`

- **Mục đích**: Thư viện các components dùng chung, có thể được import vào các micro-frontend khác
- **Cấu trúc**: Mỗi component là một module độc lập với các sub-components (modals) bên trong
- **File quan trọng**: `index.ts` - Export tất cả components để dễ dàng import

#### 3. `services/`

- **Mục đích**: Chứa các service xử lý business logic, gọi API
- **Quy tắc đặt tên**: `{feature}.service.ts`
- **Ví dụ**: `user.service.ts`, `clients.service.ts`

#### 4. `interfaces/`

- **Mục đích**: Định nghĩa TypeScript interfaces/types cho các đối tượng dữ liệu
- **Quy tắc đặt tên**: `{feature}.interface.ts`
- **Ví dụ**: `user.interface.ts`, `client.interface.ts`

#### 5. `constants/`

- **Mục đích**: Chứa các hằng số dùng chung trong ứng dụng
- **Ví dụ**: URLs, paths, settings constants

#### 6. `environments/`

- **Mục đích**: Cấu hình cho các môi trường khác nhau (dev, staging, production)

---

## Quy Tắc Tổ Chức Component

### Cấu Trúc Component

Mỗi component trong `components/` có cấu trúc như sau:

```
components/
└── {feature-name}/                    # Component chính
    ├── {feature-name}.component.ts    # Component chính
    ├── {feature-name}.component.html   # Template chính
    ├── {feature-name}.component.scss   # Styles chính
    ├── {feature-name}.route.ts         # Routes (nếu có)
    │
    └── {sub-feature}/                  # Sub-component (Modal/Child)
        ├── {sub-feature}.component.ts
        ├── {sub-feature}.component.html
        ├── {sub-feature}.component.scss
        │
        └── {nested-sub-feature}/       # Có thể nested nhiều cấp
            └── ...
```

### Ví Dụ Thực Tế

```
components/
└── clients/
    ├── clients.component.ts           # Component chính - danh sách clients
    ├── clients.component.html
    ├── clients.component.scss
    ├── clients.route.ts
    │
    └── client-management/             # Sub-component level 1
        ├── client-management.component.ts
        ├── client-management.component.html
        ├── client-management.component.scss
        │
        ├── form-client/               # Sub-component level 2 (Modal)
        │   ├── form-client.component.ts
        │   ├── form-client.component.html
        │   ├── form-client.component.scss
        │   │
        │   └── general-setting/      # Sub-component level 3 (Modal)
        │       ├── general-setting.component.ts
        │       ├── general-setting.component.html
        │       └── general-setting.component.scss
        │
        └── client-secret/            # Sub-component level 2 (Modal)
            ├── client-secret.component.ts
            ├── client-secret.component.html
            └── client-secret.component.scss
```

### Quy Tắc Đặt Tên

1. **Component chính**: `{feature-name}.component.ts`
2. **Sub-component (Modal)**: Tên mô tả chức năng, ví dụ:
   - `form-client` (form thêm/sửa client)
   - `client-detail-setting` (cài đặt chi tiết client)
   - `email-log-detail` (chi tiết email log)

3. **File naming convention**:
   - Component: `kebab-case.component.ts`
   - Service: `kebab-case.service.ts`
   - Interface: `kebab-case.interface.ts`

---

## Hướng Dẫn Tạo Component Mới

### Bước 1: Tạo Component Chính

Khi cần tạo một component mới trong `components/`, sử dụng Angular CLI:

```bash
# Di chuyển vào thư mục components
cd src/components

# Cách 1: Lệnh đầy đủ
ng generate component {feature-name}

# Cách 2: Viết tắt (khuyến nghị)
ng g c {feature-name}

# Ví dụ:
ng g c new-feature
```

**Lưu ý**:

- Component **tự động là standalone** (đã config trong `angular.json`, không cần `--standalone`)
- Angular CLI sẽ tự động tạo 3 files: `.ts`, `.html`, `.scss`
- Không tạo test files (đã config trong `angular.json`)

### Bước 2: Tạo Sub-Component (Modal)

Khi cần tạo modal/sub-component bên trong component chính:

```bash
# Di chuyển vào thư mục component cha
cd src/components/{feature-name}

# Cách 1: Lệnh đầy đủ
ng generate component {sub-feature-name}

# Cách 2: Viết tắt (khuyến nghị)
ng g c {sub-feature-name}

# Ví dụ: Tạo modal form trong clients
cd src/components/clients
ng g c form-client
```

### Bước 3: Tạo Nested Component (Modal trong Modal)

Nếu cần tạo component con của sub-component:

```bash
# Di chuyển vào thư mục sub-component
cd src/components/{feature-name}/{sub-feature-name}

# Cách 1: Lệnh đầy đủ
ng generate component {nested-feature-name}

# Cách 2: Viết tắt (khuyến nghị)
ng g c {nested-feature-name}

# Ví dụ:
cd src/components/clients/form-client
ng g c general-setting
```

### Bước 4: Cấu Hình Component

Sau khi tạo component, cần:

1. **Import các dependencies cần thiết** trong component:

   ```typescript
   import { Component, inject } from '@angular/core';
   import { MatDialog } from '@angular/material/dialog';
   import { MODAL_SIZE } from '@epas/core';
   ```

2. **Cấu hình Modal** (nếu là modal):

   ```typescript
   const dialogRef = this.dialog.open(YourModalComponent, {
     ...MODAL_SIZE.MEDIUM, // hoặc MODAL_SIZE.SMALL, MODAL_SIZE.LARGE
   });
   ```

3. **Export component** trong `components/index.ts` (xem phần sau)

---

## Quy Tắc Export Component

### Nguyên Tắc Export

Tất cả components phải được export trong file `src/components/index.ts` để:

- Dễ dàng import từ bên ngoài
- Quản lý tập trung các exports
- Tránh import đường dẫn dài

### Cách Export

#### 1. Component Chính

```typescript
// src/components/index.ts
export * from './{feature-name}/{feature-name}.component';
```

**Ví dụ**:

```typescript
export * from './users/users.component';
export * from './clients/clients.component';
export * from './roles/roles.component';
```

#### 2. Sub-Component (Modal)

```typescript
// src/components/index.ts
export * from './{feature-name}/{sub-feature}/{sub-feature}.component';
```

**Ví dụ**:

```typescript
export * from './email/email-log/email-log.component';
export * from './email/email-sender-config/email-sender-config.component';
export * from './email/template-email/template-email.component';
```

#### 3. Nested Component

```typescript
// src/components/index.ts
export * from './{feature-name}/{sub-feature}/{nested-feature}/{nested-feature}.component';
```

**Ví dụ**:

```typescript
export * from './process-monitor/process-monitor-detail/process-monitor-detail.component';
```

#### 4. Routes (nếu có)

```typescript
// src/components/index.ts
export * from './{feature-name}/{feature-name}.route';
```

**Ví dụ**:

```typescript
export * from './process-monitor/process.route';
export * from './clients/clients.route';
```

### Thứ Tự Export

Sắp xếp exports theo thứ tự alphabet để dễ quản lý:

```typescript
// src/components/index.ts
// A-C
export * from './clients/clients.component';
export * from './clients/clients.route';

// D-F
export * from './email/email-log/email-log.component';

// G-I
export * from './groups/groups.component';

// ...
```

### Lưu Ý

- **KHÔNG** export các component internal (chỉ dùng trong nội bộ component cha)
- **CHỈ** export các component có thể được sử dụng từ bên ngoài
- **LUÔN** export component chính và các modal quan trọng

---

## Quy Tắc Tổ Chức Service

### Cấu Trúc Service

Mỗi feature nên có một service tương ứng trong `src/services/`:

```
services/
└── {feature-name}.service.ts
```

### Tạo Service Mới

Sử dụng Angular CLI để tạo service:

```bash
# Cách 1: Lệnh đầy đủ
ng generate service services/{feature-name}

# Cách 2: Viết tắt (khuyến nghị)
ng g s services/{feature-name}

# Ví dụ:
ng g s services/user
ng g s services/clients
```

**Lưu ý**:

- Service được tạo trong thư mục `src/services/`
- Không tạo test files (đã config trong `angular.json`)

### Quy Tắc Đặt Tên

- Tên file: `{feature-name}.service.ts` (kebab-case)
- Tên class: `{FeatureName}Service` (PascalCase)

**Ví dụ**:

- File: `user.service.ts` → Class: `UserService`
- File: `clients.service.ts` → Class: `ClientsService`
- File: `email-log.service.ts` → Class: `EmailLogService`

### Cấu Trúc Service Mẫu

```typescript
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class FeatureNameService {
  private http = inject(HttpClient);
  private baseUrl = '/api/feature-name';

  findAll(): Observable<any> {
    return this.http.get(`${this.baseUrl}`);
  }

  findById(id: string): Observable<any> {
    return this.http.get(`${this.baseUrl}/${id}`);
  }

  create(data: any): Observable<any> {
    return this.http.post(`${this.baseUrl}`, data);
  }

  update(id: string, data: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/${id}`, data);
  }

  delete(id: string): Observable<any> {
    return this.http.delete(`${this.baseUrl}/${id}`);
  }
}
```

### Sử Dụng Service trong Component

```typescript
import { Component, inject } from '@angular/core';
import { FeatureNameService } from '@/services/feature-name.service';

@Component({
  selector: 'app-feature',
  // ...
})
export class FeatureComponent {
  private featureService = inject(FeatureNameService);

  getData() {
    this.featureService.findAll().subscribe({
      next: (res) => {
        // Handle success
      },
      error: (err) => {
        // Handle error
      },
    });
  }
}
```

---

## Quy Tắc Tổ Chức Interface

### Cấu Trúc Interface

Mỗi feature nên có interface tương ứng trong `src/interfaces/`:

```
interfaces/
└── {feature-name}.interface.ts
```

### Quy Tắc Đặt Tên

- Tên file: `{feature-name}.interface.ts` (kebab-case)
- Tên interface: `{FeatureName}` hoặc `{FeatureName}Interface` (PascalCase)

**Ví dụ**:

- File: `user.interface.ts` → Interface: `User`
- File: `client.interface.ts` → Interface: `Client`
- File: `email-log.interface.ts` → Interface: `EmailLog`

### Cấu Trúc Interface Mẫu

```typescript
// src/interfaces/feature-name.interface.ts

export interface FeatureName {
  id?: string;
  name: string;
  description?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface FeatureNameSearchFilter {
  keyword?: string;
  status?: string;
  pageable: {
    page: number;
    size: number;
  };
}
```

### Sử Dụng Interface

```typescript
import { FeatureName } from '@/interfaces/feature-name.interface';

export class FeatureComponent {
  data: FeatureName[] = [];

  // ...
}
```

---

## Quy Tắc Tổ Chức Constants

### Cấu Trúc Constants

Các constants được tổ chức theo chức năng trong `src/constants/`:

```
constants/
├── url.constant.ts        # API URLs
├── path.constant.ts       # Route paths
├── setting.constant.ts    # App settings
└── ...
```

### Quy Tắc Đặt Tên

- Tên file: `{purpose}.constant.ts` (kebab-case)
- Tên constant: `UPPER_SNAKE_CASE`

**Ví dụ**:

```typescript
// url.constant.ts
export const API_BASE_URL = 'https://api.example.com';
export const USER_API_URL = `${API_BASE_URL}/users`;

// path.constant.ts
export const USER_PATH = '/users';
export const CLIENT_PATH = '/clients';
```

---

## Best Practices

### 1. Component Structure

- ✅ **Standalone Components**: Luôn sử dụng standalone components (tự động config trong `angular.json`)
- ✅ **Dependency Injection**: Sử dụng `inject()` thay vì constructor injection
- ✅ **OnPush Change Detection**: Cân nhắc sử dụng `ChangeDetectionStrategy.OnPush` cho performance
- ✅ **Module Federation**: Components có thể được expose và sử dụng bởi các micro-frontend khác

### 2. Modal Management

- ✅ **MODAL_SIZE**: Sử dụng `MODAL_SIZE` từ `@epas/core`:
  - `MODAL_SIZE.XS` - Extra Small
  - `MODAL_SIZE.SMALL` - Small
  - `MODAL_SIZE.MEDIUM` - Medium (mặc định)
  - `MODAL_SIZE.LARGE` - Large

```typescript
import { MODAL_SIZE } from '@epas/core';

const dialogRef = this.dialog.open(YourModalComponent, {
  ...MODAL_SIZE.MEDIUM,
});
```

### 3. Error Handling

- ✅ Luôn xử lý error trong subscribe
- ✅ Sử dụng `ToastService` để hiển thị thông báo lỗi

```typescript
this.service.findAll().subscribe({
  next: (res) => {
    // Handle success
  },
  error: (err) => {
    this.toastService.showError('Lỗi lấy dữ liệu', 'Lỗi');
  },
});
```

### 4. Code Organization

- ✅ Import theo thứ tự:
  1. Angular core imports
  2. Angular Material imports
  3. Third-party imports
  4. Local imports (services, interfaces, components)

```typescript
// 1. Angular core
import { Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';

// 2. Angular Material
import { MatDialog } from '@angular/material/dialog';

// 3. Third-party
import { Observable } from 'rxjs';

// 4. Local imports
import { UserService } from '@/services/user.service';
import { User } from '@/interfaces/user.interface';
```

### 5. Naming Conventions

- ✅ **Files**: kebab-case (`user-profile.component.ts`)
- ✅ **Classes**: PascalCase (`UserProfileComponent`)
- ✅ **Variables/Methods**: camelCase (`getUserData()`)
- ✅ **Constants**: UPPER_SNAKE_CASE (`API_BASE_URL`)

### 6. Path Aliases

Dự án đã cấu hình path alias `@/` để trỏ đến thư mục `src/`. Sử dụng path aliases để import dễ đọc hơn:

```typescript
// ❌ Thay vì (không khuyến nghị)
import { UserService } from '../../../services/user.service';
import { User } from '../../../interfaces/user.interface';

// ✅ Sử dụng (khuyến nghị)
import { UserService } from '@/services/user.service';
import { User } from '@/interfaces/user.interface';
```

**Cấu hình**:
- Path alias được định nghĩa trong `tsconfig.app.json` và `webpack.config.js`
- `@/*` trỏ đến `src/*`

### 7. Component Communication

- ✅ **Parent → Child**: Sử dụng `@Input()`
- ✅ **Child → Parent**: Sử dụng `@Output()` hoặc `EventEmitter`
- ✅ **Sibling/Unrelated**: Sử dụng Service hoặc State Management

### 8. Performance

- ✅ Sử dụng `OnPush` change detection khi có thể
- ✅ Unsubscribe subscriptions (sử dụng `takeUntilDestroyed` hoặc `DestroyRef`)
- ✅ Lazy load modules/components khi cần

```typescript
import { DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

export class FeatureComponent {
  private destroyRef = inject(DestroyRef);

  loadData() {
    this.service.findAll().pipe(takeUntilDestroyed(this.destroyRef)).subscribe(/* ... */);
  }
}
```

---

## Tóm Tắt Quy Trình Tạo Component Mới

1. **Tạo component bằng Angular CLI**:

   ```bash
   cd src/components
   ng g c {feature-name}
   ```

2. **Tạo sub-components (modals) nếu cần**:

   ```bash
   cd src/components/{feature-name}
   ng g c {sub-feature}
   ```

3. **Tạo service tương ứng**:

   ```bash
   ng g s services/{feature-name}
   ```

4. **Tạo interface tương ứng**:
   - Tạo file `src/interfaces/{feature-name}.interface.ts`

5. **Export component trong `components/index.ts`**:

   ```typescript
   export * from './{feature-name}/{feature-name}.component';
   export * from './{feature-name}/{sub-feature}/{sub-feature}.component';
   ```

6. **Implement logic và UI**

7. **Test và verify**


---

## Module Federation

### Giới Thiệu

Dự án sử dụng Module Federation để expose components và routes cho các micro-frontend khác trong hệ thống EPAS.

### Cấu Hình

Module Federation được cấu hình trong `webpack.config.js`:

```javascript
{
  name: 'common',
  exposes: {
    './Routes': './src/app/app.routes.ts',
  },
  shared: {
    ...shareAll({ singleton: true, strictVersion: false, requiredVersion: false }),
  },
}
```

### Exposed Modules

- `./Routes`: Routes của ứng dụng (`src/app/app.routes.ts`)

### Sử Dụng Trong Micro-Frontend Khác

Các micro-frontend khác có thể import routes từ FE Common:

```typescript
// Trong micro-frontend khác
import { routes as commonRoutes } from 'common/Routes';
```

### Shared Dependencies

Tất cả dependencies được share với `singleton: true` để đảm bảo chỉ có một instance được load.

---

## Lưu Ý Quan Trọng

⚠️ **KHÔNG BAO GIỜ**:

- Thêm `--standalone` khi tạo component (đã config mặc định)
- Quên export component trong `index.ts`
- Hard-code URLs, paths (phải dùng constants)
- Tạo component/service trực tiếp bằng tay (phải dùng Angular CLI)
- Sử dụng relative paths dài (phải dùng path alias `@/`)

✅ **LUÔN LUÔN**:

- Sử dụng Angular CLI để tạo components/services
- Export components trong `index.ts`
- Sử dụng path aliases (`@/`)
- Xử lý errors đầy đủ
- Follow naming conventions
- Đọc CODING_GUIDE.md trước khi code

---

**Tài liệu này sẽ được cập nhật khi có thay đổi trong quy tắc dự án.**
