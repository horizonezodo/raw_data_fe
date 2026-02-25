import { AfterViewInit, Component, ElementRef, Input, OnChanges, SimpleChanges, ViewChild } from '@angular/core';
import BpmnModeler from 'camunda-bpmn-js/lib/camunda-platform/Modeler';

@Component({
  selector: 'app-bpmn-process-modeler',
  templateUrl: './bpmn-process-modeler.component.html',
  standalone: true,
  styleUrls: ['./bpmn-process-modeler.component.scss']
})
export class BpmnProcessModelerComponent implements AfterViewInit, OnChanges {
  @Input() diagram: string;
  @Input() activity: Map<string, number>;
  @ViewChild('canvas', { static: true }) private canvasRef!: ElementRef;
  private bpmnModeler!: BpmnModeler;

  constructor() {
  }

  ngAfterViewInit(): void {
    this.bpmnModeler = new BpmnModeler({
      container: this.canvasRef.nativeElement
    });

    if (this.diagram) {
      this.importDiagram(this.diagram);
    }
  }


  async ngOnChanges(changes: SimpleChanges): Promise<void> {
    if (changes['diagram'] && changes['diagram'].currentValue) {
      await this.importDiagram(changes['diagram'].currentValue);
    }

  }

  private async importDiagram(diagram: string): Promise<void> {
    try {
      if (!this.bpmnModeler) {
        this.bpmnModeler = new BpmnModeler({
          container: this.canvasRef.nativeElement
        });
      }

      await this.bpmnModeler.importXML(diagram);
      const canvas = this.bpmnModeler.get('canvas') as any;
      canvas.zoom(0.7);

      const elementRegistry = this.bpmnModeler.get('elementRegistry') as any;
      const modeling = this.bpmnModeler.get('modeling') as any;
      const elementFactory = this.bpmnModeler.get('elementFactory') as any;
      const moddle = this.bpmnModeler.get('moddle') as any;


      this.activity.forEach((count, activityId) => {
        const taskElement = elementRegistry.get(activityId);
        if (taskElement) {
          modeling.setColor(taskElement, { stroke: '#FFA07A', fill: '#c2ff80' });

          const textAnnotation = elementFactory.createShape({
            type: 'bpmn:TextAnnotation',
            businessObject: moddle.create('bpmn:TextAnnotation', {
              text: count.toString()
            })
          });

          modeling.appendShape(taskElement, textAnnotation, {
            x: taskElement.x + 30,
            y: taskElement.y + 90
          });
        }
      });
    } catch (err) {
      console.error('Lỗi import sơ đồ:', err);
    }
  }


}
