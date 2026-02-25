import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TransactionBranchComponent } from './transaction-branch.component';

describe('TransactionBranchComponent', () => {
  let component: TransactionBranchComponent;
  let fixture: ComponentFixture<TransactionBranchComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [TransactionBranchComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(TransactionBranchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
