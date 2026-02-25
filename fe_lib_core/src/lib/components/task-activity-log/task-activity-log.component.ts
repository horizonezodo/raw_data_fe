import { CommonModule } from "@angular/common";
import { Component, Input, OnChanges, SimpleChanges } from "@angular/core";
import { TbCommentComponent } from "./tb-comment/tb-comment.component";
import { TbTrackingComponent } from "./tb-tracking/tb-tracking";
import { MatExpansionModule } from "@angular/material/expansion";
import {
  CommentDto,
  TrackingDto,
} from "src/lib/interfaces/task-activity-log.interface";

const STATUS_MAP: Record<string, string> = {
  ACTIVE: "Đang thực hiện",
  COMPLETE: "Hoàn thành",
  REJECT: "Từ chối",
  CANCEL: "Hủy",
  APPROVE: "Phê duyệt",
};

@Component({
  selector: "lib-task-activity-log",
  standalone: true,
  imports: [
    CommonModule,
    MatExpansionModule,
    TbCommentComponent,
    TbTrackingComponent,
  ],
  templateUrl: "./task-activity-log.component.html",
})
export class TaskActivityLogComponent implements OnChanges {
  @Input() taskComments?: CommentDto[];
  @Input() taskTrackings?: TrackingDto[];

  formattedTaskComments: CommentDto[] = [];
  formattedTaskTrackings: TrackingDto[] = [];

  ngOnChanges(changes: SimpleChanges): void {
    if (changes["taskComments"] && this.taskComments) {
      this.formattedTaskComments = this.taskComments.map((comment) => ({
        ...comment,
        status: STATUS_MAP[comment.status || ""] || comment.status,
      }));
    }

    if (changes["taskTrackings"] && this.taskTrackings) {
      this.formattedTaskTrackings = this.taskTrackings.map((tracking) => ({
        ...tracking,
        status: STATUS_MAP[tracking.status || ""] || tracking.status,
      }));
    }
  }
}
