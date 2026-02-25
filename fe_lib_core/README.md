# @epas/core

Thư viện Angular chung cho các ứng dụng EPAS, cung cấp components, services, models, enums, utils và styles.

## 📦 Cài đặt

```bash
npm install @epas/core
```

**Yêu cầu:**

- Angular ~20.3.0
- Angular Material ~20.2.12
- Angular CDK ~20.2.12

## 🚀 Sử dụng

### Components

Tất cả components là **standalone**, import trực tiếp vào `imports`:

```typescript
import { Component } from "@angular/core";
import { BtnComponent } from "@epas/core";

@Component({
  selector: "app-example",
  imports: [BtnComponent],
  template: ` <lib-btn customType="save" (clicked)="onSave()"> Lưu </lib-btn> `,
})
export class ExampleComponent {
  onSave() {
    console.log("Saved!");
  }
}
```

**Các components có sẵn:**

- `BtnComponent` - Button component
- `ConfirmDialogComponent` - Dialog xác nhận
- `DialogEditImgComponent` - Dialog chỉnh sửa ảnh
- `FormFieldComponent` - Form field wrapper
- `MenuTreeSelectComponent` - Tree select menu
- `TabFlexComponent` - Tabs component
- `TbBeComponent` - Table backend
- `TbFeComponent` - Table frontend
- `TextareaComponent` - Textarea component
- `TitleFilterDateComponent` - Title với filter date
- `TitleFlexComponent` - Title flex layout

### Services

```typescript
import { HttpClientService, ToastService } from "@epas/core";
import { inject } from "@angular/core";

export class MyComponent {
  httpService = inject(HttpClientService);
  toastService = inject(ToastService);

  loadData() {
    this.httpService.get({ url: "/api/data" }).subscribe((data) => {
      this.toastService.showSuccess("Tải dữ liệu thành công!");
    });
  }
}
```

### Models & Enums

```typescript
import {
  HttpOptions,
  PageableRequest,
  LocalStorageEnum,
  Verbs,
} from "@epas/core";

const options: HttpOptions = {
  url: "/api/users",
  params: { page: 1 },
};
```

### Utils

```typescript
import { setLocaltWithTTL, getLocalWithTTL, createControl } from "@epas/core";

// LocalStorage với TTL
setLocaltWithTTL("key", { data: "value" }, 3600000);
const data = getLocalWithTTL("key");

// Form control
const control = createControl("", [Validators.required]);
```

### Styles

**Trong component SCSS:**

```scss
@use "@epas/core/styles/variables" as *;

.my-component {
  background-color: $color-light-primary;
  color: $color-neutral-white;
}
```

**Hoặc import tất cả styles:**

```scss
@use "@epas/core/styles" as *;
```

**Trong `angular.json` (global styles):**

```json
{
  "styles": ["node_modules/@epas/core/styles/index.scss"]
}
```

**Các file styles có sẵn:**

- `variables.scss` - Biến màu sắc, spacing
- `mixins.scss` - Mixins và utility classes
- `fonts.scss` - Font definitions
- `bootstrap.scss` - Bootstrap utilities
- `material.scss` - Material overrides
- `layout.scss` - Layout utilities
- `custom.scss` - Custom styles
- `global.scss` - Global styles
- `ngx-toastr.scss` - Toastr styles

## 🛠️ Phát triển

### Cấu trúc thư mục

```
src/lib/
├── components/     # Angular components
├── services/       # Services
├── models/         # TypeScript interfaces/models
├── enums/          # Enums
├── utils/          # Utility functions
└── styles/         # SCSS styles
```

### Thêm component mới

1. Tạo component trong `src/lib/components/`
2. Export từ `src/public-api.ts`:
   ```typescript
   export * from "./lib/components/my-component/my-component";
   ```

### Build

```bash
npm run build
```

Output: `dist/core/`

### Publish

```bash
npm run release
```

Script này sẽ tự động:

- Build library
- Tăng version
- Publish lên npm

## 📝 Ví dụ đầy đủ

```typescript
import { Component, inject } from "@angular/core";
import {
  BtnComponent,
  HttpClientService,
  ToastService,
  LocalStorageEnum,
} from "@epas/core";

@Component({
  selector: "app-example",
  imports: [BtnComponent],
  template: `
    <lib-btn customType="save" (clicked)="handleSave()"> Lưu dữ liệu </lib-btn>
  `,
})
export class ExampleComponent {
  httpService = inject(HttpClientService);
  toastService = inject(ToastService);

  handleSave() {
    this.httpService
      .post({
        url: "/api/save",
        body: { data: "example" },
      })
      .subscribe({
        next: () => this.toastService.showSuccess("Lưu thành công!"),
        error: () => this.toastService.showError("Lỗi khi lưu!"),
      });
  }
}
```

## 📚 Tài liệu

- Components: Xem source code trong `src/lib/components/`
- Models: Xem interfaces trong `src/lib/models/`
- Styles: Xem variables trong `src/lib/styles/variables.scss`

## 🤝 Đóng góp

Repository: `https://gitlab.com/epas/epas-cli/fe-host`

## 📄 License

UNLICENSED
