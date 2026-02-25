import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MenuTreeSelectComponent } from './menu-tree-select.component';

describe('MenuTreeSelectComponent', () => {
  let component: MenuTreeSelectComponent;
  let fixture: ComponentFixture<MenuTreeSelectComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MenuTreeSelectComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(MenuTreeSelectComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
