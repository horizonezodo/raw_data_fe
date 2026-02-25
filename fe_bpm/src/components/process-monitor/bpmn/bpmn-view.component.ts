import { Component, ElementRef, Input, OnChanges, OnInit, SimpleChanges, ViewChild } from '@angular/core';
import BpmnJS from 'bpmn-js/lib/Viewer';
import MoveCanvasModule from 'diagram-js/lib/navigation/movecanvas';
import { CommonModule } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatOptionModule } from '@angular/material/core';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';

import { MatExpansionModule } from '@angular/material/expansion';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { HistoricActivityInstanceModel } from '@/interfaces/historic-activity-instance.interface';
import type Canvas from 'diagram-js/lib/core/Canvas';
import type ElementRegistry from 'diagram-js/lib/core/ElementRegistry';
import type GraphicsFactory from 'diagram-js/lib/core/GraphicsFactory';
import type Overlays from 'diagram-js/lib/features/overlays/Overlays';
import { Connection, Shape } from 'diagram-js/lib/model';

@Component({
  selector: 'app-bpmn-view',

  templateUrl: './bpmn-view.component.html',
  styleUrls: ['./bpmn-view.component.scss'],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatSelectModule,
    MatOptionModule,
    MatIconModule,
    FormsModule,
    MatButtonModule,
    MatExpansionModule
  ],
  standalone: true
})
export class BpmnViewComponent implements OnInit, OnChanges {
  @ViewChild('canvasRef', { static: true }) private readonly canvasRef!: ElementRef;
  @Input() bpmnXml = '';
  @Input() historicActivityInstance!: HistoricActivityInstanceModel[];
  title = 'ePAS';
  private readonly bpmnJS!: BpmnJS;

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

      const canvas = this.bpmnJS.get<Canvas>('canvas');
      canvas.zoom('fit-viewport');


      // Lấy mức zoom hiện tại và giảm đi một chút (ví dụ: 90%)
      const currentZoom = canvas.zoom();
      canvas.zoom(currentZoom * 0.9); // giảm xuống còn 90% của fit

      // Xoá watermark "bjs-powered-by"
      const poweredByEl = document.querySelector('.bjs-powered-by');
      if (poweredByEl) poweredByEl.remove();

      const elementRegistry = this.bpmnJS.get<ElementRegistry>('elementRegistry');
      const graphicsFactory = this.bpmnJS.get<GraphicsFactory>('graphicsFactory');

      for (const element of elementRegistry.getAll()) {
        const bo = element.businessObject;
        const di = element['di'];
        const waypoints = element['waypoints'];

        if (!bo?.$type || !di || waypoints) {
          continue;
        }


        switch (bo.$type) {
          case 'bpmn:StartEvent':
            di.fill = '#4CAF50';
            di.stroke = '#388E3C';
            break;

          case 'bpmn:EndEvent':
            di.fill = '#F44336';
            di.stroke = '#D32F2F';
            break;

          case 'bpmn:ExclusiveGateway':
            di.fill = '#FFF176';
            di.stroke = '#FBC02D';
            break;
        }

        // Type guard cho canvas.getGraphics
        if (!('x' in element && 'y' in element)) {
          continue;
        }

        const gfx = canvas.getGraphics(element as Shape | Connection);
        if (!gfx) {
          continue;
        }

        graphicsFactory.update('shape', element as Shape, gfx);
      }

      this.highlightTasks();


      const completedIds = this.historicActivityInstance
        .filter((act) => act.endTime != null)
        .map((act) => act.activityId);

      this.highlightFlowsBetweenActivities(completedIds);
    } catch (err) {
      console.error('Error loading diagram:', err);
    }
  }

  highlightFlowsBetweenActivities(activityIds: string[]) {
    const elementRegistry = this.bpmnJS.get<ElementRegistry>('elementRegistry');
    const canvas = this.bpmnJS.get<Canvas>('canvas');

    const flows = elementRegistry.filter((el: any) => el.type === 'bpmn:SequenceFlow');

    const flowIdsToHighlight: string[] = [];
    for (const flow of flows) {
      const sourceId = flow.businessObject.sourceRef.id;
      const targetId = flow.businessObject.targetRef.id;

      // nếu source và target đều nằm trong các activity đã đi qua, theo thứ tự
      const sourceIndex = activityIds.indexOf(sourceId);
      const targetIndex = activityIds.indexOf(targetId);

      if (sourceIndex !== -1 && targetIndex !== -1 && sourceIndex < targetIndex) {
        flowIdsToHighlight.push(flow.id);
      }
    }

    for (const flowId of flowIdsToHighlight) {
      const element = elementRegistry.get(flowId);
      if (!element) return;

      const gfx = canvas.getGraphics(element as Shape | Connection);
      const path = gfx?.querySelector('path');

      if (path) {
        path.style.stroke = 'green';
        path.style.strokeWidth = '4px';
      }
    }
  }

  private highlightTasks() {
    if (!this.historicActivityInstance || !this.bpmnJS) return;
    const canvas = this.bpmnJS.get<Canvas>('canvas');
    const elementRegistry = this.bpmnJS.get<ElementRegistry>('elementRegistry');
    const overlays = this.bpmnJS.get<Overlays>('overlays');
    for (const item of this.historicActivityInstance) {

      const element = elementRegistry.get(item.activityId);
      if (!element) {
        return;
      }

      // Nếu task đã hoàn thành thì thêm icon ✔
      if (item.endTime) {
        overlays.add(item.activityId, {
          position: {
            top: 2,
            right: 2,
          },
          html: `<div style="font-size: 16px; color: green; font-weight: bold;">✔</div>`,
        });
      } else {
        // Nếu đang chạy, thêm border vàng
        const gfx = canvas.getGraphics(element as Shape | Connection);
        const shape = gfx?.querySelector('rect, polygon, path, ellipse');

        if (shape instanceof SVGElement) {
          shape.style.stroke = '#FFC107';
          shape.style.strokeWidth = '3px';
        }

      }
    }
  }

  private readonly currentZoom = 1;

  zoom(scaleFactor: number) {
    const canvas = this.bpmnJS.get<Canvas>('canvas');
    const currentZoom = canvas.zoom(); // lấy zoom hiện tại từ canvas
    const newZoom = currentZoom * scaleFactor;

    canvas.zoom(newZoom);
  }
}
