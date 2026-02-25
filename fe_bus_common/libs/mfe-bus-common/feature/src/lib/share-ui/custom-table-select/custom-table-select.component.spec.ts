import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CustomTableSelectComponent } from './custom-table-select.component';

describe('CustomTableSelectComponent', () => {
  let component: CustomTableSelectComponent;
  let fixture: ComponentFixture<CustomTableSelectComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CustomTableSelectComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(CustomTableSelectComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
