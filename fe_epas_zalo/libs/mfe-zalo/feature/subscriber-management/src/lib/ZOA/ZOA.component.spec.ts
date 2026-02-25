import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ZOAComponent } from './ZOA.component';

describe('ZOAComponent', () => {
  let component: ZOAComponent;
  let fixture: ComponentFixture<ZOAComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ZOAComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ZOAComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
