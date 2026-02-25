import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TempalteFileDetailComponent } from './tempalte-file-detail.component';

describe('TempalteFileDetailComponent', () => {
  let component: TempalteFileDetailComponent;
  let fixture: ComponentFixture<TempalteFileDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [TempalteFileDetailComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(TempalteFileDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
