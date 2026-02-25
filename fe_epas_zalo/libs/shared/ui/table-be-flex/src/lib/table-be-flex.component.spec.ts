import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TableBeFlexComponent } from './table-be-flex.component';

describe('TableCustomComponent', () => {
  let component: TableBeFlexComponent;
  let fixture: ComponentFixture<TableBeFlexComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [TableBeFlexComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(TableBeFlexComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
