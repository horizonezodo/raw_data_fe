import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ManagementTempalteFileComponent } from './management-tempalte-file.component';

describe('ManagementTempalteFileComponent', () => {
  let component: ManagementTempalteFileComponent;
  let fixture: ComponentFixture<ManagementTempalteFileComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ManagementTempalteFileComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ManagementTempalteFileComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
