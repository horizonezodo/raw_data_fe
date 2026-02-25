import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EmailLogDetailComponent } from './email-log-detail.component';

describe('EmailLogDetailComponent', () => {
  let component: EmailLogDetailComponent;
  let fixture: ComponentFixture<EmailLogDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EmailLogDetailComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(EmailLogDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
