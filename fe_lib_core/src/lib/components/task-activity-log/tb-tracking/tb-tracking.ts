import { Component, Input } from "@angular/core";
import { TbFeComponent } from "../../tb-fe/tb-fe.component";
import {
  ColumnsTbfeConfig,
  TbfeConfig,
} from "../../../interfaces/tb-fe.interface";
import { TrackingDto } from "../../../interfaces/task-activity-log.interface";

@Component({
  selector: "lib-tb-tracking",
  imports: [TbFeComponent],
  templateUrl: "./tb-tracking.html",
})
export class TbTrackingComponent {
  @Input() taskTrackings?: TrackingDto[];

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
      key: "taskStartTime",
      label: "Thời gian sinh tác vụ",
      type: "date-time-iso",
      width: "150px",
      isFormatDateTime: true,
    },
    {
      key: "acceptedDate",
      label: "Thời gian tiếp nhận",
      type: "date-time-iso",
      width: "150px",
      isFormatDateTime: true,
    },
    {
      key: "completeTime",
      label: "Thời gian hoàn thành",
      type: "date-time-iso",
      width: "150px",
      isFormatDateTime: true,
    },
    {
      key: "executorCode",
      label: "Mã người thực hiện",
      type: "text",
      width: "150px",
    },
    {
      key: "executorName",
      label: "Tên người thực hiện",
      type: "text",
      width: "150px",
    },
  ];

  pageIndex = 0;
  pageSize = 10;
  pageSizeOptions = [5, 10, 25, 100];
}
