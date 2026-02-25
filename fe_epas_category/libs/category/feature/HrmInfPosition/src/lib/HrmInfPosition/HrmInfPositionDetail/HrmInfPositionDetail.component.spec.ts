import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HrmInfPositionDetailComponent } from './HrmInfPositionDetail.component';

describe('HrmInfPositionDetailComponent', () => {
  let component: HrmInfPositionDetailComponent;
  let fixture: ComponentFixture<HrmInfPositionDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [HrmInfPositionDetailComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(HrmInfPositionDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
