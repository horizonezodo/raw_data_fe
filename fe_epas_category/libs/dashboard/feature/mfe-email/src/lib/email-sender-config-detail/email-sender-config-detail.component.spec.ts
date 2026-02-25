import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EmailSenderConfigDetailComponent } from './email-sender-config-detail.component';

describe('EmailSenderConfigDetailComponent', () => {
  let component: EmailSenderConfigDetailComponent;
  let fixture: ComponentFixture<EmailSenderConfigDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EmailSenderConfigDetailComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(EmailSenderConfigDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
