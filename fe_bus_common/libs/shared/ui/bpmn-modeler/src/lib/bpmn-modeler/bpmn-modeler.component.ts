import {
  AfterViewInit,
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
  ViewChild
} from '@angular/core';
import BpmnModeler from 'camunda-bpmn-js/lib/camunda-platform/Modeler';
import { ToastService } from '@mfe/service-common';
import { BpmnService } from 'data-access';


@Component({
  selector: 'app-bpmn-modeler',
  templateUrl: './bpmn-modeler.component.html',
  standalone: true,
  styleUrls: ['./bpmn-modeler.component.scss']
})
export class BpmnModelerComponent implements AfterViewInit, OnChanges {
  files: File[] = [];
  @Input()fileName: string;
  @Input() diagram: string;
  @ViewChild('canvas', { static: true }) private canvasRef!: ElementRef;
  @ViewChild('properties', { static: true }) private propertiesRef!: ElementRef;
  @Output() saveFile = new EventEmitter<File>;

  private bpmnModeler!: BpmnModeler;

  constructor(private toastService: ToastService,
              private bpmnService: BpmnService) {
  }



  async ngOnChanges(changes: SimpleChanges): Promise<void> {
    if (changes['diagram'] && changes['diagram'].currentValue) {
    await  this.importDiagram(changes['diagram'].currentValue);
    }
  }


  ngAfterViewInit(): void {
    this.bpmnModeler = new BpmnModeler({
      container: this.canvasRef.nativeElement,
      propertiesPanel: {
        parent: this.propertiesRef.nativeElement
      }
    });

    if (this.diagram) {
      this.importDiagram(this.diagram);
    }
  }


  private async importDiagram(diagram: string): Promise<void> {
    try {
      await this.bpmnModeler.importXML(diagram);
      const canvas = this.bpmnModeler.get('canvas') as any;
      canvas.zoom('fit-viewport');
    } catch (err) {
      console.error('Lỗi import:', err);
    }
  }

  async saveFileBpmn() {
    try {
      const { xml } = await this.bpmnModeler.saveXML({ format: true });
      const blob = new Blob([xml], { type: 'application/xml' });
      const file = new File([blob], this.fileName, { type: 'application/xml' });
      this.files.push(file);
      this.bpmnService.uploadFiles(this.files).subscribe({
        next: () => {
          this.toastService.showSuccess('Lưu file BPMN thành công', 'Success');
        }
      });
    } catch (err) {
      this.toastService.showError('Lỗi lưu file BPMN', 'Error');
      console.error('Lỗi lưu file BPMN:', err);
    }
  };




}
