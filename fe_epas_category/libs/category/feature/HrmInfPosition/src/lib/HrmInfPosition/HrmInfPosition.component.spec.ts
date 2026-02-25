import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HrmInfPositionComponent } from './HrmInfPosition.component';

describe('HrmInfPositionComponent', () => {
  let component: HrmInfPositionComponent;
  let fixture: ComponentFixture<HrmInfPositionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HrmInfPositionComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(HrmInfPositionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
