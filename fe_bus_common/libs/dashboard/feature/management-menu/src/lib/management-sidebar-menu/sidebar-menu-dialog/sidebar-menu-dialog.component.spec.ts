import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SidebarMenuDialogComponent } from './sidebar-menu-dialog.component';

describe('SidebarMenuDialogComponent', () => {
  let component: SidebarMenuDialogComponent;
  let fixture: ComponentFixture<SidebarMenuDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SidebarMenuDialogComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(SidebarMenuDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
