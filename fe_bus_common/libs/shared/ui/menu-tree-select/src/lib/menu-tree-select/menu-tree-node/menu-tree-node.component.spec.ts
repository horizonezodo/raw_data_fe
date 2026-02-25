import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MenuTreeNodeComponent } from './menu-tree-node.component';

describe('MenuTreeNodeComponent', () => {
  let component: MenuTreeNodeComponent;
  let fixture: ComponentFixture<MenuTreeNodeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MenuTreeNodeComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(MenuTreeNodeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
