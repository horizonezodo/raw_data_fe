import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CollateralTypeDetailComponent } from './collateral-type-detail.component';

describe('CollateralTypeDetailComponent', () => {
  let component: CollateralTypeDetailComponent;
  let fixture: ComponentFixture<CollateralTypeDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CollateralTypeDetailComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(CollateralTypeDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
