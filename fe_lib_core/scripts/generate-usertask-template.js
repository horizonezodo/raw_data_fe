const fs = require("fs/promises");
const path = require("path");

// Helper function to convert kebab-case to PascalCase
function toPascalCase(str) {
  return str
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join("");
}

// Helper function to convert kebab-case to camelCase
function toCamelCase(str) {
  const pascal = toPascalCase(str);
  return pascal.charAt(0).toLowerCase() + pascal.slice(1);
}

// Helper function to convert kebab-case to UPPER_SNAKE_CASE
function toUpperSnakeCase(str) {
  return str.toUpperCase().replace(/-/g, "_");
}

// Helper function to replace placeholders in template
function replacePlaceholders(template, usertaskName) {
  const pascalName = toPascalCase(usertaskName);
  const camelName = toCamelCase(usertaskName);
  const upperSnakeCase = toUpperSnakeCase(usertaskName);
  return template
    .replace(/\[usertask-name\]/g, usertaskName)
    .replace(/\[UsertaskName\]/g, pascalName)
    .replace(/\[usertaskName\]/g, camelName)
    .replace(/\[USERTASKNAME\]/g, upperSnakeCase);
}

// Create directory if it doesn't exist
async function ensureDir(dirPath) {
  try {
    await fs.mkdir(dirPath, { recursive: true });
  } catch (error) {
    // Directory might already exist, ignore error
  }
}

// Write file with content
async function writeFile(filePath, content) {
  await ensureDir(path.dirname(filePath));
  await fs.writeFile(filePath, content, "utf-8");
}

// Template for info component TypeScript
function getInfoComponentTs(usertaskName) {
  return `import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { BtnComponent } from '@epas/core';

@Component({
  selector: 'app-[usertask-name]-info',
  imports: [CommonModule, BtnComponent],
  templateUrl: './[usertask-name]-info.component.html',
})
export class [UsertaskName]InfoComponent implements OnInit {
  private readonly router = inject(Router);

  constructor() {}

  ngOnInit(): void {
    // TODO: Khởi tạo component
  }

  onAdd(): void {
    // TODO: Điều chỉnh prefix route nếu cần (ví dụ: 'crm/[usertask-name]/init')
    this.router.navigate(['[usertask-name]/init']);
  }
}
`;
}

// Template for info component HTML
function getInfoComponentHtml(usertaskName) {
  return `<div class="[usertask-name]-info-container">
  <div class="d-flex justify-content-between align-items-center mb-3">
    <h2>[UsertaskName] Info</h2>
    <lib-btn customType="add" (clicked)="onAdd()">Thêm mới</lib-btn>
  </div>
  <!-- TODO: Thêm nội dung ở đây -->
</div>
`;
}

// Template for shared tab component TypeScript
function getSharedTabComponentTs(usertaskName) {
  return `import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-[usertask-name]-shared-tab',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './[usertask-name]-shared-tab.component.html',
})
export class [UsertaskName]SharedTabComponent {
  @Input() formGroup?: FormGroup;
  @Input() isReadonly = false;

  constructor() {}
}
`;
}

// Template for shared tab component HTML
function getSharedTabComponentHtml(usertaskName) {
  return `<div class="[usertask-name]-shared-tab-container">
  <h3>Thông tin chung</h3>
  <!-- TODO: Thêm nội dung tab ở đây -->
  <!-- Ví dụ: -->
  <!-- <form [formGroup]="formGroup" *ngIf="formGroup"> -->
  <!--   <div class="form-group"> -->
  <!--     <label>Tên</label> -->
  <!--     <input type="text" formControlName="name" [readonly]="isReadonly" /> -->
  <!--   </div> -->
  <!-- </form> -->
</div>
`;
}

// Template for init component TypeScript
function getInitComponentTs(usertaskName) {
  return `import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import {
  TabFlexComponent,
  BtnComponent,
  TaskAttachmentsComponent,
  TaskFileDto,
} from '@epas/core';
import { [UsertaskName]SharedTabComponent } from '../../shared/[usertask-name]-shared-tab/[usertask-name]-shared-tab.component';

@Component({
  selector: 'app-[usertask-name]-init',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TabFlexComponent,
    BtnComponent,
    TaskAttachmentsComponent,
    [UsertaskName]SharedTabComponent,
  ],
  templateUrl: './[usertask-name]-init.component.html',
})
export class [UsertaskName]InitComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);

  selectedTab = 0;
  mainFormGroup!: FormGroup;
  taskFiles: TaskFileDto[] = [];

  // TODO: Thêm các tab tùy chỉnh ở đầu
  // Ví dụ: { id: 1, label: 'Tab 2' }, { id: 2, label: 'Tab 3' }
  // Tab hồ sơ đính kèm luôn là tab cuối cùng (id: 999)
  tabs = [
    { id: 0, label: 'Thông tin chung' },
    // TODO: Thêm các tab tùy chỉnh của bạn ở đây (ví dụ: { id: 1, label: 'Tab khác' })
    { id: 999, label: 'Hồ sơ đính kèm' },
  ];

  ngOnInit(): void {
    this.initForm();
    // TODO: Đọc thêm tham số từ URL nếu cần
    this.route.queryParams.subscribe((params) => {
      const taskId = params['taskId'];
      // Sử dụng taskId nếu cần
    });
  }

  private initForm(): void {
    this.mainFormGroup = this.fb.group({
      // TODO: Thêm các form control ở đây
    });
  }

  handleTabChange(tabId: number) {
    this.selectedTab = tabId;
  }

  onSave(): void {
    // TODO: Triển khai logic lưu
  }

  onClose(): void {
    // TODO: Điều chỉnh route quay lại nếu cần
    this.router.navigate(['/bpm/transaction-inbox']);
  }
}
`;
}

// Template for init component HTML
function getInitComponentHtml(usertaskName) {
  return `<div class="modal-container">
  <div class="modal-header">Đăng ký hồ sơ [usertask-name]</div>
  <div class="modal-body">
    <lib-tab-flex
      [tabs]="tabs"
      [selectedTabId]="selectedTab"
      (tabChange)="handleTabChange($event)"
    >
      <div class="p-2">
        @if (selectedTab === 0) {
          <app-[usertask-name]-shared-tab [formGroup]="mainFormGroup" [isReadonly]="false" />
        }

        <!-- TODO: Thêm nội dung tab tùy chỉnh khác ở đây -->
        <!-- Ví dụ: -->
        <!-- @if (selectedTab === 1) { -->
        <!--   <div>Nội dung tab 2</div> -->
        <!-- } -->

        @if (selectedTab === 999) {
          <lib-task-attachments
            [(taskFiles)]="taskFiles"
            [documentTemplates]="[]"
            [downloadFileFn]="undefined"
          />
        }
      </div>
    </lib-tab-flex>
  </div>
  <div class="modal-footer">
    <lib-btn customType="save" (clicked)="onSave()">Hoàn thành</lib-btn>
    <lib-btn customType="back" (clicked)="onClose()">Quay lại</lib-btn>
  </div>
</div>
`;
}

// Template for register approve component TypeScript
function getRegisterApproveComponentTs(usertaskName) {
  return `import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';

import {
  BtnComponent,
  TabFlexComponent,
  TaskActivityLogComponent,
  TaskAttachmentsComponent,
} from '@epas/core';
import { ApprovalAction, UserTaskBaseService } from '@/services/user-task-base.service';
import { [UsertaskName]SharedTabComponent } from '../../shared/[usertask-name]-shared-tab/[usertask-name]-shared-tab.component';

@Component({
  selector: 'app-[usertask-name]-register-approve',
  imports: [
    CommonModule,
    TabFlexComponent,
    BtnComponent,
    TaskActivityLogComponent,
    TaskAttachmentsComponent,
    [UsertaskName]SharedTabComponent,
  ],
  templateUrl: './[usertask-name]-register-approve.component.html',
})
export class [UsertaskName]RegisterApproveComponent implements OnInit {
  private readonly userTaskBaseService = inject(UserTaskBaseService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  selectedTab = 0;
  taskId?: string;
  isLoading = false;
  processInstanceCode?: string;
  mainFormGroup?: any; // TODO: Định nghĩa FormGroup nếu cần

  // TODO: Thêm các tab tùy chỉnh ở đầu
  // Ví dụ: { id: 1, label: 'Tab 2' }, { id: 2, label: 'Tab 3' }
  // Tab hồ sơ đính kèm và lưu vết tác vụ luôn là 2 tab cuối cùng (id: 998, 999)
  tabs = [
    { id: 0, label: 'Thông tin chung' },
    // TODO: Thêm các tab tùy chỉnh của bạn ở đây (ví dụ: { id: 1, label: 'Tab khác' })
    { id: 998, label: 'Hồ sơ đính kèm' },
    { id: 999, label: 'Lưu vết tác vụ' },
  ];

  ngOnInit() {
    // Lấy taskId từ query params
    this.route.queryParams.subscribe((params) => {
      this.taskId = params['taskId'];
      if (this.taskId) {
        this.loadData();
      }
    });
  }

  loadData() {
    // TODO: Tải dữ liệu để phê duyệt
    if (this.taskId) {
      this.isLoading = true;
      // TODO: Gọi service để tải dữ liệu
      this.isLoading = false;
    }
  }

  handleTabChange(tabId: number) {
    this.selectedTab = tabId;
  }

  private submitTaskDecision(approvalAction: ApprovalAction): void {
    if (!this.taskId) return;

    this.userTaskBaseService.submitTaskDecisionWithDialog(
      approvalAction,
      () => ({
        task: {
          taskId: this.taskId!,
        },
        processInstanceCode: this.processInstanceCode,
      }),
      () => this.router.navigate(['/bpm/transaction-inbox']),
    );
  }

  onApprove(): void {
    this.submitTaskDecision(ApprovalAction.APPROVE);
  }

  onReject(): void {
    this.submitTaskDecision(ApprovalAction.REJECT);
  }

  onBack(): void {
    this.router.navigate(['/bpm/transaction-inbox']);
  }
}
`;
}

// Template for register approve component HTML
function getRegisterApproveComponentHtml(usertaskName) {
  return `<div class="modal-container">
  <div class="modal-header">Phê duyệt đăng ký hồ sơ [usertask-name]</div>
  <div class="modal-body">
    <lib-tab-flex [tabs]="tabs" [selectedTabId]="selectedTab" (tabChange)="handleTabChange($event)">
      <div class="p-2">
        @if (isLoading) {
          <div class="text-center p-4">Đang tải dữ liệu...</div>
        } @else {
          @if (selectedTab === 0) {
            <app-[usertask-name]-shared-tab [formGroup]="mainFormGroup" [isReadonly]="true" />
          }

          <!-- TODO: Thêm các tab tùy chỉnh khác ở đây trước hồ sơ đính kèm và lưu vết tác vụ -->
          <!-- Ví dụ: -->
          <!-- @if (selectedTab === 1) { -->
          <!--   <div>Nội dung tab tùy chỉnh</div> -->
          <!-- } -->

          @if (selectedTab === 998) {
            <lib-task-attachments
              [taskFiles]="[]"
              [documentTemplates]="[]"
              [disable]="true"
              [downloadFileFn]="undefined"
            />
          }
          @if (selectedTab === 999) {
            <lib-task-activity-log
              [taskComments]="[]"
              [taskInboxes]="[]"
            />
          }
        }
      </div>
    </lib-tab-flex>
  </div>
  <div class="modal-footer">
    <lib-btn customType="save" (clicked)="onApprove()">Phê duyệt</lib-btn>
    <lib-btn customType="cancel" (clicked)="onReject()">Từ chối</lib-btn>
    <lib-btn customType="back" (clicked)="onBack()">Quay lại</lib-btn>
  </div>
</div>
`;
}

// Template for register edit component TypeScript
function getRegisterEditComponentTs(usertaskName) {
  return `import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';

import {
  BtnComponent,
  TabFlexComponent,
  TaskActivityLogComponent,
  TaskAttachmentsComponent,
  TaskFileDto,
} from '@epas/core';
import { [UsertaskName]SharedTabComponent } from '../../shared/[usertask-name]-shared-tab/[usertask-name]-shared-tab.component';

@Component({
  selector: 'app-[usertask-name]-register-edit',
  imports: [
    CommonModule,
    TabFlexComponent,
    BtnComponent,
    TaskActivityLogComponent,
    TaskAttachmentsComponent,
    [UsertaskName]SharedTabComponent,
  ],
  templateUrl: './[usertask-name]-register-edit.component.html',
})
export class [UsertaskName]RegisterEditComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  selectedTab = 0;
  taskId?: string;
  isLoading = false;
  processInstanceCode?: string;
  taskFiles: TaskFileDto[] = [];
  deletedFileIds: string[] = [];
  mainFormGroup?: any; // TODO: Định nghĩa FormGroup nếu cần

  // TODO: Thêm các tab tùy chỉnh ở đầu
  // Ví dụ: { id: 1, label: 'Tab 2' }, { id: 2, label: 'Tab 3' }
  // Tab hồ sơ đính kèm và lưu vết tác vụ luôn là 2 tab cuối cùng (id: 998, 999)
  tabs = [
    { id: 0, label: 'Thông tin chung' },
    // TODO: Thêm các tab tùy chỉnh của bạn ở đây (ví dụ: { id: 1, label: 'Tab khác' })
    { id: 998, label: 'Hồ sơ đính kèm' },
    { id: 999, label: 'Lưu vết tác vụ' },
  ];

  ngOnInit() {
    // Lấy taskId từ query params
    this.route.queryParams.subscribe((params) => {
      this.taskId = params['taskId'];
      if (this.taskId) {
        this.loadData();
      }
    });
  }

  loadData() {
    // TODO: Tải dữ liệu để chỉnh sửa
    if (this.taskId) {
      this.isLoading = true;
      // TODO: Gọi service để tải dữ liệu
      this.isLoading = false;
    }
  }

  handleTabChange(tabId: number) {
    this.selectedTab = tabId;
  }

  onComplete(): void {
    // TODO: Triển khai logic hoàn thành
    // Validate form, build DTO, submit to service
    if (this.taskId) {
      // TODO: Gửi dữ liệu đã chỉnh sửa
      this.router.navigate(['/bpm/transaction-inbox']);
    }
  }

  onBack(): void {
    this.router.navigate(['/bpm/transaction-inbox']);
  }
}
`;
}

// Template for register edit component HTML
function getRegisterEditComponentHtml(usertaskName) {
  return `<div class="modal-container">
  <div class="modal-header">Chỉnh sửa đăng ký hồ sơ [usertask-name]</div>
  <div class="modal-body">
    <lib-tab-flex [tabs]="tabs" [selectedTabId]="selectedTab" (tabChange)="handleTabChange($event)">
      <div class="p-2">
        @if (isLoading) {
          <div class="text-center p-4">Đang tải dữ liệu...</div>
        } @else {
          @if (selectedTab === 0) {
            <app-[usertask-name]-shared-tab [formGroup]="mainFormGroup" [isReadonly]="false" />
          }

          <!-- TODO: Thêm các tab tùy chỉnh khác ở đây trước hồ sơ đính kèm và lưu vết tác vụ -->
          <!-- Ví dụ: -->
          <!-- @if (selectedTab === 1) { -->
          <!--   <div>Nội dung tab tùy chỉnh</div> -->
          <!-- } -->

          @if (selectedTab === 998) {
            <lib-task-attachments
              [taskFiles]="taskFiles"
              [documentTemplates]="[]"
              [downloadFileFn]="undefined"
              (taskFilesChange)="taskFiles = $event"
              (deletedFileIdsChange)="deletedFileIds = $event"
            />
          }
          @if (selectedTab === 999) {
            <lib-task-activity-log
              [taskComments]="[]"
              [taskInboxes]="[]"
            />
          }
        }
      </div>
    </lib-tab-flex>
  </div>
  <div class="modal-footer">
    <lib-btn customType="save" (clicked)="onComplete()">Hoàn thành</lib-btn>
    <lib-btn customType="back" (clicked)="onBack()">Quay lại</lib-btn>
  </div>
</div>
`;
}

// Template for routes TypeScript
function getRoutesTs(usertaskName) {
  return `// Định nghĩa các path và route liên quan đến [usertask-name] để dùng chung

import { Route } from '@angular/router';

// Nhóm tất cả route của [usertask-name] vào một mảng để dùng chung ở app.routes.ts
export const [usertaskName]Routes: Route[] = [
  {
    path: '[usertask-name]',
    children: [
      {
        path: 'info',
        loadComponent: () =>
          import('./info/[usertask-name]-info.component').then(
            (m) => m.[UsertaskName]InfoComponent,
          ),
      },
      {
        path: 'init',
        loadComponent: () =>
          import('./info/init/[usertask-name]-init.component').then(
            (m) => m.[UsertaskName]InitComponent,
          ),
      },
      {
        path: 'register/approve',
        loadComponent: () =>
          import('./register/approve/[usertask-name]-register-approve.component').then(
            (m) => m.[UsertaskName]RegisterApproveComponent,
          ),
      },
      {
        path: 'register/edit',
        loadComponent: () =>
          import('./register/edit/[usertask-name]-register-edit.component').then(
            (m) => m.[UsertaskName]RegisterEditComponent,
          ),
      },
    ],
  },
];
`;
}

// Update app.routes.ts to include new routes
async function updateAppRoutes(usertaskName) {
  const appRoutesPath = path.join(process.cwd(), "src", "app", "app.routes.ts");

  try {
    let content = await fs.readFile(appRoutesPath, "utf-8");
    const camelName = toCamelCase(usertaskName);
    const routesVarName = `${camelName}Routes`;
    const importPath = `@/components/${usertaskName}/${usertaskName}.routes`;

    // Check if import already exists
    const importPattern = new RegExp(`import.*${routesVarName}.*from`, "g");
    if (!importPattern.test(content)) {
      // Find the last import statement and add after it
      const lines = content.split("\n");
      let lastImportLineIndex = -1;
      for (let i = 0; i < lines.length; i++) {
        if (lines[i].trim().startsWith("import ")) {
          lastImportLineIndex = i;
        }
      }

      if (lastImportLineIndex >= 0) {
        const importStatement = `import { ${routesVarName} } from '${importPath}';`;
        lines.splice(lastImportLineIndex + 1, 0, importStatement);
        content = lines.join("\n");
      }
    }

    // Check if routes are already added
    const spreadPattern = new RegExp(`\\.\\.\\.${routesVarName}`, "g");
    if (!spreadPattern.test(content)) {
      // Find the routes array and add before closing bracket
      const routesArrayRegex =
        /export const routes: Route\[\] = \[([\s\S]*?)\];/;
      const routesArrayMatch = content.match(routesArrayRegex);

      if (routesArrayMatch) {
        // Find position of closing bracket
        const arrayEndIndex =
          routesArrayMatch.index + routesArrayMatch[0].lastIndexOf("]");

        // Add the new routes entry before closing bracket
        const newRoutesEntry = `  ...${routesVarName},\n`;
        content =
          content.slice(0, arrayEndIndex) +
          newRoutesEntry +
          content.slice(arrayEndIndex);
      }
    }

    await fs.writeFile(appRoutesPath, content, "utf-8");
    console.log(`Updated app.routes.ts with ${routesVarName}`);
  } catch (error) {
    console.warn(
      `⚠️  Warning: Could not update app.routes.ts: ${error.message}`
    );
    console.warn(
      `   Please manually add: import { ${toCamelCase(
        usertaskName
      )}Routes } from '@/components/${usertaskName}/${usertaskName}.routes';`
    );
    console.warn(
      `   And add ...${toCamelCase(usertaskName)}Routes to the routes array.`
    );
  }
}

// Main function to generate template
async function generateTemplate(usertaskName) {
  const baseDir = path.join(process.cwd(), "src", "components", usertaskName);

  console.log(`Generating template for: ${usertaskName}`);
  console.log(`Base directory: ${baseDir}`);

  // Create directory structure
  const dirs = [
    path.join(baseDir, "edit"),
    path.join(baseDir, "info", "init"),
    path.join(baseDir, "register", "approve"),
    path.join(baseDir, "register", "edit"),
    path.join(baseDir, "shared", `${usertaskName}-shared-tab`),
  ];

  for (const dir of dirs) {
    await ensureDir(dir);
    console.log(`Created directory: ${dir}`);
  }

  // Generate info component files
  const infoComponentTs = replacePlaceholders(
    getInfoComponentTs(usertaskName),
    usertaskName
  );
  const infoComponentHtml = replacePlaceholders(
    getInfoComponentHtml(usertaskName),
    usertaskName
  );
  await writeFile(
    path.join(baseDir, "info", `${usertaskName}-info.component.ts`),
    infoComponentTs
  );
  await writeFile(
    path.join(baseDir, "info", `${usertaskName}-info.component.html`),
    infoComponentHtml
  );
  console.log(`Generated info component files`);

  // Generate init component files
  const initComponentTs = replacePlaceholders(
    getInitComponentTs(usertaskName),
    usertaskName
  );
  const initComponentHtml = replacePlaceholders(
    getInitComponentHtml(usertaskName),
    usertaskName
  );
  await writeFile(
    path.join(baseDir, "info", "init", `${usertaskName}-init.component.ts`),
    initComponentTs
  );
  await writeFile(
    path.join(baseDir, "info", "init", `${usertaskName}-init.component.html`),
    initComponentHtml
  );
  console.log(`Generated init component files`);

  // Generate register approve component files
  const approveComponentTs = replacePlaceholders(
    getRegisterApproveComponentTs(usertaskName),
    usertaskName
  );
  const approveComponentHtml = replacePlaceholders(
    getRegisterApproveComponentHtml(usertaskName),
    usertaskName
  );
  await writeFile(
    path.join(
      baseDir,
      "register",
      "approve",
      `${usertaskName}-register-approve.component.ts`
    ),
    approveComponentTs
  );
  await writeFile(
    path.join(
      baseDir,
      "register",
      "approve",
      `${usertaskName}-register-approve.component.html`
    ),
    approveComponentHtml
  );
  console.log(`Generated register approve component files`);

  // Generate register edit component files
  const editComponentTs = replacePlaceholders(
    getRegisterEditComponentTs(usertaskName),
    usertaskName
  );
  const editComponentHtml = replacePlaceholders(
    getRegisterEditComponentHtml(usertaskName),
    usertaskName
  );
  await writeFile(
    path.join(
      baseDir,
      "register",
      "edit",
      `${usertaskName}-register-edit.component.ts`
    ),
    editComponentTs
  );
  await writeFile(
    path.join(
      baseDir,
      "register",
      "edit",
      `${usertaskName}-register-edit.component.html`
    ),
    editComponentHtml
  );
  console.log(`Generated register edit component files`);

  // Generate routes file
  const routesTs = replacePlaceholders(getRoutesTs(usertaskName), usertaskName);
  await writeFile(path.join(baseDir, `${usertaskName}.routes.ts`), routesTs);
  console.log(`Generated routes file`);

  // Generate shared tab component files
  const sharedTabComponentTs = replacePlaceholders(
    getSharedTabComponentTs(usertaskName),
    usertaskName
  );
  const sharedTabComponentHtml = replacePlaceholders(
    getSharedTabComponentHtml(usertaskName),
    usertaskName
  );
  await writeFile(
    path.join(
      baseDir,
      "shared",
      `${usertaskName}-shared-tab`,
      `${usertaskName}-shared-tab.component.ts`
    ),
    sharedTabComponentTs
  );
  await writeFile(
    path.join(
      baseDir,
      "shared",
      `${usertaskName}-shared-tab`,
      `${usertaskName}-shared-tab.component.html`
    ),
    sharedTabComponentHtml
  );
  console.log(`Generated shared tab component files`);

  // Update app.routes.ts
  await updateAppRoutes(usertaskName);

  console.log(`\n✅ Template generation completed for: ${usertaskName}`);
  console.log(`📁 Files created in: ${baseDir}`);
}

// Main execution
async function main() {
  const args = process.argv.slice(2);
  if (args.length === 0) {
    console.error("❌ Error: Please provide a usertask name");
    console.log("Usage: npm run generate:usertask -- <usertask-name>");
    console.log("Example: npm run generate:usertask -- customer");
    process.exit(1);
  }

  const usertaskName = args[0];
  if (!/^[a-z][a-z0-9-]*$/.test(usertaskName)) {
    console.error(
      "❌ Error: Usertask name must be in kebab-case (lowercase, hyphens allowed)"
    );
    console.log("Example: customer, user-task, my-component");
    process.exit(1);
  }

  try {
    await generateTemplate(usertaskName);
  } catch (error) {
    console.error("❌ Error generating template:", error);
    process.exit(1);
  }
}

main();
