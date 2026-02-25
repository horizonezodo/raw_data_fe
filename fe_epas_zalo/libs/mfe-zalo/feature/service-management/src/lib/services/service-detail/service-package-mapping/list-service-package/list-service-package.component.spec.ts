import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ListServicePackageComponent } from './list-service-package.component';

describe('ListServicePackageComponent', () => {
  let component: ListServicePackageComponent;
  let fixture: ComponentFixture<ListServicePackageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ListServicePackageComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ListServicePackageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
