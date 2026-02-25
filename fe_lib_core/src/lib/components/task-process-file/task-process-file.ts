import { CommonModule } from "@angular/common";
import { ActivatedRoute } from "@angular/router";
import {
  AfterViewInit,
  Component,
  Input,
  Output,
  EventEmitter,
  OnChanges,
  SimpleChanges,
  TemplateRef,
  ViewChild,
  inject,
} from "@angular/core";
import { Observable } from "rxjs";
import { MatIconModule } from "@angular/material/icon";
import { MatTooltipModule } from "@angular/material/tooltip";
import { TxnTableComponent } from "../txn-table/txn-table.component";
import {
  TxnTableColumn,
  TxnTableConfig,
  TxnTablePageChangeEvent,
} from "../../interfaces/txn-table.interface";
import {
  FileDto,
  ProcessFileDto,
  ComCfgProcessFileDto,
} from "../../interfaces/task-process-file.interface";
import { autoMapCellTemplates } from "../../utils/txn-table.utils";
import { ToastService } from "../../services/toast.service";

@Component({
  selector: "lib-task-process-file",
  imports: [CommonModule, TxnTableComponent, MatIconModule, MatTooltipModule],
  templateUrl: "./task-process-file.html",
  styleUrl: "./task-process-file.scss",
})
export class TaskProcessFileComponent {
  @Input() taskProcessFiles?: ProcessFileDto[];
  @Input() tableConfig?: Partial<TxnTableConfig>;
  // Template tài liệu truyền từ ngoài vào
  @Input() processFilesTemplate?: ComCfgProcessFileDto[];
  @Input() disable?: boolean = false;
  // Hàm download file được truyền từ container, vd: customerRegisterService.downloadFile
  @Input() downloadFileFn?: (fileId: string) => Observable<Blob>;
  @Output() taskFilesChange = new EventEmitter<ProcessFileDto[]>();
  @Output() deletedFileIdsChange = new EventEmitter<string[]>();
  @Output() exportExcel = new EventEmitter<any[]>();
  @ViewChild("name") nameTemplate?: TemplateRef<any>;
  @ViewChild("file") fileTemplate?: TemplateRef<any>;
  @ViewChild("actions") actionsTemplate?: TemplateRef<any>;

  private readonly toastService = inject(ToastService);
  private readonly route = inject(ActivatedRoute);

  // Các định dạng file được phép mặc định
  private readonly ALLOWED_EXTENSIONS = [
    "doc",
    "docx",
    "pdf",
    "xls",
    "xlsx",
    "png",
    "jpeg",
    "jpg",
    "ppt",
    "pptx",
    "jrxml",
    "DOC",
    "DOCX",
    "PDF",
    "XLS",
    "XLSX",
    "PNG",
    "JPEG",
    "JPG",
    "PPT",
    "PPTX",
  ];
  private readonly MAX_FILE_SIZE_MB = 10; // 10MB

  // Config mặc định
  private readonly defaultTableConfig: TxnTableConfig = {
    showHeader: true,
    showSearch: true,
    showDownloadExcel: true,
    showViewColumn: true,
    showSelection: false,
    showRowNumber: false,
    showActions: true,
    showPagination: true,
    pageSizeOptions: [5, 10, 25, 100],
    defaultPageSize: 10,
    rowIdentifierKey: "code",
    height: "calc(100vh - 234px)",
  };

  // Getter để merge config mặc định với config từ input
  get mergedTableConfig(): TxnTableConfig {
    const layout = this.route.snapshot.queryParamMap.get("layout");
    const offset = layout === "false" ? "234px" : "322px";

    return {
      ...this.defaultTableConfig,
      ...this.tableConfig,
      showActions: this.disable
        ? false
        : (this.tableConfig?.showActions ??
          this.defaultTableConfig.showActions),
      height: this.tableConfig?.height ?? `calc(100vh - ${offset})`,
    };
  }

  columns: TxnTableColumn[] = [
    { key: "code", label: "Mã tài liệu", visible: true, width: "150px" },
    { key: "name", label: "Tên tài liệu", visible: true, width: "350px" },
    { key: "file", label: "File", visible: true, minWidth: "400px" },
  ];

  cellTemplates: Record<string, TemplateRef<any>> = {};

  pageIndex = 0;
  pageSize = 10;
  searchKeyword = "";

  // Dữ liệu attachments: mỗi row tương ứng 1 mã tài liệu, chứa nhiều file
  attachments: any[] = [];
  private isInternalChange = false; // Flag để tránh loop khi two-way binding
  // Track các file đã bị xóa (fileId từ server) để gửi deletedFileIds
  private readonly deletedFileIds = new Set<string>();

  ngAfterViewInit(): void {
    this.cellTemplates = autoMapCellTemplates(this, this.columns);
    this.loadAttachments();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (
      (changes["taskProcessFiles"] || changes["processFilesTemplate"]) &&
      !this.isInternalChange
    ) {
      this.loadAttachments();
    }
    this.isInternalChange = false;
  }

  private loadAttachments(): void {
    // Reset deletedFileIds khi load lại từ input (tránh tích lũy khi input thay đổi)
    this.deletedFileIds.clear();

    // Luôn tạo rows mặc định từ template (ưu tiên từ input, fallback default)
    const taskFilesMap = new Map<string, ProcessFileDto>();

    // Map taskFiles input vào Map để dễ tìm kiếm theo fileCode
    if (this.taskProcessFiles && this.taskProcessFiles.length > 0) {
      this.taskProcessFiles.forEach((taskFile) => {
        const code = taskFile.processFileCode || (taskFile as any).fileCode;
        if (code) {
          taskFilesMap.set(code, taskFile);
        }
      });
    }

    const templates =
      this.processFilesTemplate && this.processFilesTemplate.length > 0
        ? this.processFilesTemplate
        : [];

    // Tạo attachments từ templates, map với data từ input
    this.attachments = templates.map((template) => {
      const taskFile = taskFilesMap.get(template.processFileCode);

      // Tách files thành 2 loại: files từ server (có filePath) và files mới (có file object)
      const existingFiles: any[] = [];
      const newFiles: File[] = [];

      if (taskFile?.files) {
        for (const file of taskFile.files) {
          if ((file as any).file) {
            // File mới được chọn (có file object)
            newFiles.push((file as any).file);
          } else if (file.filePath || file.fileName) {
            // File từ server (có filePath hoặc fileName)
            existingFiles.push({
              fileId: file.fileId,
              fileName: file.fileName || "",
              filePath: file.filePath || file.fileName || "",
              fileSizeMb: file.fileSize ? file.fileSize / (1024 * 1024) : 0,
              fileType: file.fileType,
            });
          }
        }
      }

      return {
        code: template.processFileCode,
        name: template.processFileName,
        isAvatar: template.isAvatar,
        required: template.fileTypeCode === "001",
        maxSizeMb: template.fileSize || 10,
        allowedExtensions:
          template.fileType || "doc,docx,pdf,xls,xlsx,png,jpeg,jpg,ppt,pptx",
        files: existingFiles,
        // Danh sách file mới được người dùng chọn/upload cho row này
        selectedFiles: newFiles,
        action: "",
      };
    });
  }

  get pagedAttachments(): any[] {
    const filtered = this.getFilteredAttachments();
    const start = this.pageIndex * this.pageSize;
    const end = start + this.pageSize;
    return filtered.slice(start, end);
  }

  get totalRecords(): number {
    return this.getFilteredAttachments().length;
  }

  onExportExcel(): void {
    const data = this.getFilteredAttachments();
    // Emit dữ liệu ra ngoài để container xử lý export thực tế
    this.exportExcel.emit(data);
  }

  onDragOver(event: DragEvent): void {
    if (this.disable) {
      return;
    }
    event.preventDefault();
  }

  onFileDrop(event: DragEvent, row: any): void {
    if (this.disable) {
      return;
    }
    event.preventDefault();
    const files = Array.from(event.dataTransfer?.files || []);
    if (files.length) {
      const validFiles = this.validateFiles(files, row);
      if (validFiles.length > 0) {
        this.addFilesToRow(row, validFiles);
      }
    }
  }

  onFileSelected(event: Event, row: any): void {
    if (this.disable) {
      return;
    }
    const input = event.target as HTMLInputElement;
    const files = Array.from(input.files || []);
    if (files.length) {
      const validFiles = this.validateFiles(files, row);
      if (validFiles.length > 0) {
        this.addFilesToRow(row, validFiles);
      }
    }
    // Reset input để có thể chọn lại cùng file nếu cần
    input.value = "";
  }

  onDownloadFile(file: any): void {
    const fileId = file?.fileId;
    if (!fileId) {
      this.toastService.showWarning("Không tìm thấy fileId để tải xuống");
      return;
    }
    if (!this.downloadFileFn) {
      this.toastService.showWarning("Chưa cấu hình hàm downloadFile");
      return;
    }

    this.downloadFileFn(fileId).subscribe({
      next: (blob) => {
        const fileName = file?.fileName || fileId;
        this.saveBlob(blob, fileName);
        this.toastService.showSuccess("Tải file thành công");
      },
      error: () => {
        this.toastService.showError("Tải file thất bại");
      },
    });
  }

  getFileIcon(fileName: string | null | undefined): string {
    if (!fileName) return "insert_drive_file";
    const ext = fileName.split(".").pop()?.toLowerCase() || "";
    if (["png", "jpg", "jpeg"].includes(ext)) return "image";
    if (["pdf"].includes(ext)) return "picture_as_pdf";
    if (["xls", "xlsx"].includes(ext)) return "table_chart";
    if (["ppt", "pptx"].includes(ext)) return "slideshow";
    if (["doc", "docx"].includes(ext)) return "description";
    return "insert_drive_file";
  }

  getFileIconColor(fileName: string | null | undefined): string {
    if (!fileName) return "#7e8299";
    const ext = fileName.split(".").pop()?.toLowerCase() || "";
    if (["png", "jpg", "jpeg"].includes(ext)) return "#3f51b5";
    if (["pdf"].includes(ext)) return "#f44336";
    if (["xls", "xlsx"].includes(ext)) return "#4caf50";
    if (["ppt", "pptx"].includes(ext)) return "#ff9800";
    if (["doc", "docx"].includes(ext)) return "#2196f3";
    return "#7e8299";
  }

  getFileSize(sizeMb: number = 0): string {
    if (sizeMb < 1) {
      return `${Math.round(sizeMb * 1024)} KB`;
    }
    return `${sizeMb.toFixed(2)} MB`;
  }

  /**
   * Validate một file
   * @param file File cần validate
   * @returns true nếu hợp lệ, false nếu không hợp lệ
   */
  private validateFile(
    file: File,
    row?: any,
  ): { valid: boolean; error?: string } {
    // Kiểm tra extension
    const fileName = file.name.toLowerCase();
    const extension = fileName.split(".").pop() || "";

    const allowedExts = row?.allowedExtensions
      ? row.allowedExtensions
          .toLowerCase()
          .split(",")
          .map((e: string) => e.trim())
      : this.ALLOWED_EXTENSIONS;

    if (!allowedExts.includes(extension)) {
      return {
        valid: false,
        error: `File "${
          file.name
        }" không đúng định dạng. Chỉ chấp nhận: ${allowedExts.join(", ")}`,
      };
    }

    // Kiểm tra kích thước
    const maxSizeMb = row?.maxSizeMb || this.MAX_FILE_SIZE_MB;
    const maxSizeBytes = maxSizeMb * 1024 * 1024;

    if (file.size > maxSizeBytes) {
      return {
        valid: false,
        error: `File "${file.name}" vượt quá kích thước cho phép (${maxSizeMb}MB)`,
      };
    }

    return { valid: true };
  }

  /**
   * Validate nhiều files và hiển thị warning cho các file không hợp lệ
   * @param files Danh sách files cần validate
   * @param row Row configuration (allowedExtensions, maxSizeMb)
   * @returns Danh sách files hợp lệ
   */
  private validateFiles(files: File[], row?: any): File[] {
    const validFiles: File[] = [];
    const errors: string[] = [];

    for (const file of files) {
      const validation = this.validateFile(file, row);
      if (validation.valid) {
        validFiles.push(file);
      } else if (validation.error) {
        errors.push(validation.error);
      }
    }

    // Hiển thị warning cho các file không hợp lệ
    if (errors.length > 0) {
      const errorMessage = errors.join("\n");
      this.toastService.showWarning(errorMessage, "File không hợp lệ");
    }

    return validFiles;
  }

  private addFilesToRow(row: any, files: File[]): void {
    if (!row.selectedFiles) {
      row.selectedFiles = [];
    }
    row.selectedFiles = [...row.selectedFiles, ...files];
    this.emitTaskFilesChange();
  }

  removeExistingFile(row: any, index: number): void {
    if (row.files && index > -1 && index < row.files.length) {
      const deletedFile = row.files[index];
      // Track fileId của file bị xóa để gửi deletedFileIds
      if (deletedFile.fileId) {
        this.deletedFileIds.add(deletedFile.fileId);
      }
      row.files.splice(index, 1);
      this.emitTaskFilesChange();
      this.emitDeletedFileIdsChange();
    }
  }

  removeNewFile(row: any, index: number): void {
    if (row.selectedFiles && index > -1 && index < row.selectedFiles.length) {
      row.selectedFiles.splice(index, 1);
      this.emitTaskFilesChange();
    }
  }

  /**
   * Emit dữ liệu taskFiles ra ngoài khi có thay đổi
   * Chuyển đổi từ format attachments về TaskFileDto[]
   */
  private emitTaskFilesChange(): void {
    this.isInternalChange = true; // Đánh dấu đây là thay đổi từ component
    const taskFilesData: ProcessFileDto[] = this.attachments.map(
      (attachment) => {
        // Files từ server (đã có sẵn)
        const existingFiles = (attachment.files || []).map((f: any) => ({
          fileId: f.fileId,
          fileName: f.fileName,
          filePath: f.filePath,
          fileSize:
            f.fileSize || (f.fileSizeMb ? f.fileSizeMb * 1024 * 1024 : 0),
          fileType: f.fileType,
        }));

        // Files mới được chọn (selectedFiles)
        const newFiles = (attachment.selectedFiles || []).map((file: File) => ({
          fileName: file.name,
          filePath: "", // Chưa upload nên chưa có path
          fileSize: file.size,
          fileType: file.type || "",
          file: file, // Giữ lại File object để upload sau
        }));

        return {
          processFileCode: attachment.code,
          processFileName: attachment.name,
          files: [...existingFiles, ...newFiles],
        } as ProcessFileDto;
      },
    );

    this.taskFilesChange.emit(taskFilesData);
  }

  /**
   * Emit deletedFileIds ra ngoài khi có file bị xóa
   */
  private emitDeletedFileIdsChange(): void {
    const deletedIds = Array.from(this.deletedFileIds);
    this.deletedFileIdsChange.emit(deletedIds);
  }

  private saveBlob(blob: Blob, fileName: string): void {
    const url = globalThis.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    a.click();
    globalThis.URL.revokeObjectURL(url);
  }

  onPageChange(event: TxnTablePageChangeEvent): void {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
  }

  onSearchChange(keyword: string): void {
    this.searchKeyword = keyword ?? "";
    this.pageIndex = 0;
  }

  private getFilteredAttachments(): any[] {
    const allFiltered = this.attachments.filter((item) => item.isAvatar !== 1);
    const keyword = this.searchKeyword.trim().toLowerCase();
    if (!keyword) {
      return allFiltered;
    }
    return allFiltered.filter((item) => {
      const code = String(item.code ?? "").toLowerCase();
      const name = String(item.name ?? "").toLowerCase();
      // Tìm theo filePath thay vì fileName
      const filePaths =
        item.files
          ?.map((f: any) => String(f.filePath ?? "").toLowerCase())
          .join(" ") || "";
      // Tìm theo tên file mới được chọn
      const newFileNames =
        item.selectedFiles
          ?.map((f: File) => String(f.name ?? "").toLowerCase())
          .join(" ") || "";
      return (
        code.includes(keyword) ||
        name.includes(keyword) ||
        filePaths.includes(keyword) ||
        newFileNames.includes(keyword)
      );
    });
  }
}
