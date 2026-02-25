import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ZaloAppDetailComponent } from './zalo-app-detail.component';

describe('ZaloAppDetailComponent', () => {
  let component: ZaloAppDetailComponent;
  let fixture: ComponentFixture<ZaloAppDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ZaloAppDetailComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ZaloAppDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
