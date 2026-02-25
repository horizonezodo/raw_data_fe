import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ManagementSubMenuComponent } from './management-sub-menu.component';

describe('ManagementSubMenuComponent', () => {
  let component: ManagementSubMenuComponent;
  let fixture: ComponentFixture<ManagementSubMenuComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ManagementSubMenuComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ManagementSubMenuComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
