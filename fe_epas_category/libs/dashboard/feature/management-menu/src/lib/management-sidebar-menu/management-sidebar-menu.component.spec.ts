import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ManagementSidebarMenuComponent } from './management-sidebar-menu.component';

describe('ManagementSidebarMenuComponent', () => {
  let component: ManagementSidebarMenuComponent;
  let fixture: ComponentFixture<ManagementSidebarMenuComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ManagementSidebarMenuComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ManagementSidebarMenuComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
