import { ComponentFixture, TestBed } from '@angular/core/testing';
import { WardDtlComponent } from './ward-detail.component';

describe('WardDetailComponent', () => {
  let component: WardDtlComponent;
  let fixture: ComponentFixture<WardDtlComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WardDtlComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(WardDtlComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
