import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TransactionMappingComponent } from './transaction-mapping.component';

describe('TransactionMappingComponent', () => {
  let component: TransactionMappingComponent;
  let fixture: ComponentFixture<TransactionMappingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [TransactionMappingComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(TransactionMappingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
