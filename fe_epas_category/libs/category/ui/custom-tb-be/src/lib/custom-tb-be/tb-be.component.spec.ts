import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CustomTbBeComponent } from './tb-be.component';

describe('TbBeComponent', () => {
  let component: CustomTbBeComponent;
  let fixture: ComponentFixture<CustomTbBeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CustomTbBeComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(CustomTbBeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
