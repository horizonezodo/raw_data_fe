import {
  Component,
  ElementRef,
  Input,
  OnChanges,
  OnDestroy,
  OnInit,
  SimpleChanges,
  ViewChild,
} from '@angular/core';
import BpmnJS from 'bpmn-js/lib/Viewer';
import ZoomScrollModule from 'diagram-js/lib/navigation/zoomscroll';
import MoveCanvasModule from 'diagram-js/lib/navigation/movecanvas';
import { HistoricActivityInstanceModel, TaskModel } from 'data-access';

@Component({
  selector: 'lib-bpmn-view',

  templateUrl: './bpmn-view.component.html',
  styleUrls: ['./bpmn-view.component.scss'],
})
export class BpmnViewComponent implements OnInit, OnChanges {
  @ViewChild('canvasRef', { static: true }) private canvasRef!: ElementRef;
  @Input() bpmnXml: string = '';
  @Input() historicActivityInstance: HistoricActivityInstanceModel[];
  title: string = 'ePAS';

  private bpmnJS: BpmnJS;

  constructor() {
    this.bpmnJS = new BpmnJS({
      additionalModules: [MoveCanvasModule],
    });
  }

  ngOnInit(): void {
    this.bpmnJS.attachTo(this.canvasRef.nativeElement);
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['bpmnXml'] && this.bpmnXml) {
      this.loadDiagram(this.bpmnXml);
    }
  }

  private async loadDiagram(xml: string) {
    try {
      await this.bpmnJS.importXML(xml);

      const canvas = this.bpmnJS.get('canvas') as any;
      canvas.zoom('fit-viewport', 'auto');

      // Lấy mức zoom hiện tại và giảm đi một chút (ví dụ: 90%)
      const currentZoom = canvas.zoom();
      canvas.zoom(currentZoom * 0.9); // giảm xuống còn 90% của fit

      // Xoá watermark "bjs-powered-by"
      const poweredByEl = document.querySelector('.bjs-powered-by');
      if (poweredByEl) poweredByEl.remove();

      const elementRegistry = this.bpmnJS.get('elementRegistry') as any;
      const graphicsFactory = this.bpmnJS.get('graphicsFactory') as any;

      elementRegistry.forEach((element: any) => {
        const bo = element.businessObject;

        // Kiểm tra hợp lệ
        if (!bo || !bo.$type || !element.di || element.waypoints) return;

        // Đổi màu theo loại phần tử
        switch (bo.$type) {
          case 'bpmn:StartEvent':
            element.di.fill = '#4CAF50';
            element.di.stroke = '#388E3C';
            break;
          case 'bpmn:EndEvent':
            element.di.fill = '#F44336';
            element.di.stroke = '#D32F2F';
            break;
          case 'bpmn:ExclusiveGateway':
            element.di.fill = '#FFF176';
            element.di.stroke = '#FBC02D';
            break;
        }

        // Cập nhật lại phần tử nếu có graphics
        const gfx = canvas.getGraphics(element);
        if (gfx) {
          try {
            graphicsFactory.update('shape', element, gfx);
          } catch (e) {}
        } else {
        }

        this.highlightTasks();
      });

      const completedIds = this.historicActivityInstance
        .filter((act) => act.endTime != null)
        .map((act) => act.activityId);

      this.highlightFlowsBetweenActivities(completedIds);
    } catch (err) {}
  }

  highlightFlowsBetweenActivities(activityIds: string[]) {
    const elementRegistry = this.bpmnJS.get('elementRegistry') as any;
    const canvas = this.bpmnJS.get('canvas') as any;

    const flows = elementRegistry.filter(
      (el: any) => el.type === 'bpmn:SequenceFlow'
    );

    const flowIdsToHighlight: string[] = [];

    flows.forEach((flow: any) => {
      const sourceId = flow.businessObject.sourceRef.id;
      const targetId = flow.businessObject.targetRef.id;

      // nếu source và target đều nằm trong các activity đã đi qua, theo thứ tự
      const sourceIndex = activityIds.indexOf(sourceId);
      const targetIndex = activityIds.indexOf(targetId);

      if (
        sourceIndex !== -1 &&
        targetIndex !== -1 &&
        sourceIndex < targetIndex
      ) {
        flowIdsToHighlight.push(flow.id);
      }
    });

    flowIdsToHighlight.forEach((flowId) => {
      const element = elementRegistry.get(flowId);
      if (!element) return;

      const gfx = canvas.getGraphics(element);
      const path = gfx?.querySelector('path');

      if (path) {
        path.style.stroke = 'green';
        path.style.strokeWidth = '4px';
      }
    });
  }

  private highlightTasks() {
    if (!this.historicActivityInstance || !this.bpmnJS) return;

    const canvas = this.bpmnJS.get('canvas') as any;
    const elementRegistry = this.bpmnJS.get('elementRegistry') as any;
    const overlays = this.bpmnJS.get('overlays') as any;

    this.historicActivityInstance.forEach((item) => {
      const element = elementRegistry.get(item.activityId);
      if (!element) {
        return;
      }

      // Nếu task đã hoàn thành thì thêm icon ✔
      if (item.endTime != null) {
        overlays.add(item.activityId, {
          position: {
            top: 2,
            right: 2,
          },
          html: `<div style="font-size: 16px; color: green; font-weight: bold;">✔</div>`,
        });
      } else {
        // Nếu đang chạy, thêm border vàng
        const gfx = canvas.getGraphics(element);
        const shape = gfx?.querySelector('rect, polygon, path, ellipse');
        if (shape) {
          shape.style.stroke = '#FFC107';
          shape.style.strokeWidth = '3px';
        }
      }
    });
  }

  private currentZoom: number = 1;

  zoom(scaleFactor: number) {
    const canvas = this.bpmnJS.get('canvas') as any;
    const currentZoom = canvas.zoom(); // lấy zoom hiện tại từ canvas
    const newZoom = currentZoom * scaleFactor;

    canvas.zoom(newZoom);
  }
}
