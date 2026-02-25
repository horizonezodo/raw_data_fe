import { Component, Input } from "@angular/core";
import { TbFeComponent } from "../../tb-fe/tb-fe.component";
import {
  ColumnsTbfeConfig,
  TbfeConfig,
} from "../../../interfaces/tb-fe.interface";
import { CommentDto } from "../../../interfaces/task-activity-log.interface";

@Component({
  selector: "lib-tb-comment",
  standalone: true,
  imports: [TbFeComponent],
  templateUrl: "./tb-comment.component.html",
})
export class TbCommentComponent {
  @Input() taskComments?: CommentDto[];

  tbConfig: TbfeConfig = {
    select: false,
    sort: true,
    paginator: true,
    downloadExcel: false,
    viewColumn: true,
    search: true,
    stt: true,
    emitOnSortChange: false,
    selectedOne: false,
    showHeader: true,
    showTotalRecord: true,
    rowActive: false,
    actionDropdown: false,
  };

  columns: ColumnsTbfeConfig[] = [
    { key: "taskName", label: "Tên tác vụ", type: "text", width: "150px" },
    { key: "status", label: "Trạng thái", type: "text", width: "120px" },
    {
      key: "content",
      label: "Nội dung",
      type: "text",
      width: "200px",
      tooltip: true,
    },
    {
      key: "createdByCode",
      label: "Mã người tạo nội dung",
      type: "text",
      width: "150px",
    },
    {
      key: "createdByName",
      label: "Tên người tạo",
      type: "text",
      width: "150px",
    },
    {
      key: "createdByPosition",
      label: "Chức vụ người tạo",
      type: "text",
      width: "150px",
    },
    {
      key: "createdTime",
      label: "Thời gian tạo",
      type: "date-time-iso",
      width: "150px",
      isFormatDateTime: true,
    },
  ];

  pageIndex = 0;
  pageSize = 10;
  pageSizeOptions = [5, 10, 25, 100];
}
