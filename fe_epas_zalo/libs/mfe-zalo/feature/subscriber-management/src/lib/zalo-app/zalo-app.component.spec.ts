import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ZaloAppComponent } from './zalo-app.component';

describe('ZaloAppComponent', () => {
  let component: ZaloAppComponent;
  let fixture: ComponentFixture<ZaloAppComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ZaloAppComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ZaloAppComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
