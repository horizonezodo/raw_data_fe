import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HrmInfTitleDetailComponent } from './HrmInfTitleDetail.component';

describe('HrmInfTitleDetailComponent', () => {
  let component: HrmInfTitleDetailComponent;
  let fixture: ComponentFixture<HrmInfTitleDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [HrmInfTitleDetailComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(HrmInfTitleDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
