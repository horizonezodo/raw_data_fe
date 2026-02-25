import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AreaTypeComponent } from './area-type.component';

describe('AreaTypeComponent', () => {
  let component: AreaTypeComponent;
  let fixture: ComponentFixture<AreaTypeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AreaTypeComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(AreaTypeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
