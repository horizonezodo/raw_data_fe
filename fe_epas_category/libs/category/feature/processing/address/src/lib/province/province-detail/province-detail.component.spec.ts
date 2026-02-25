import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProvinceDetailComponent } from './province-detail.component';

describe('ProvinceDetailComponent', () => {
  let component: ProvinceDetailComponent;
  let fixture: ComponentFixture<ProvinceDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProvinceDetailComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ProvinceDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
