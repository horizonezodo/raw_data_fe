import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ZOADetailComponent } from './ZOA-detail.component';

describe('ZOADetailComponent', () => {
  let component: ZOADetailComponent;
  let fixture: ComponentFixture<ZOADetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ZOADetailComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ZOADetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
