import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  provideHttpClient
} from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting
} from '@angular/common/http/testing';

import { ReportList } from './report-list';

describe('ReportList', () => {
  let component: ReportList;
  let fixture: ComponentFixture<ReportList>;
  let httpTestingController: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReportList],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    }).compileComponents();

    httpTestingController = TestBed.inject(HttpTestingController);

    fixture = TestBed.createComponent(ReportList);
    component = fixture.componentInstance;

    fixture.detectChanges();

    const reportsRequest = httpTestingController.expectOne(
      'https://localhost:5001/api/DigitalReports'
    );

    expect(reportsRequest.request.method).toBe('GET');
    reportsRequest.flush([]);

    const officersRequest = httpTestingController.expectOne(
      'https://localhost:5001/api/SecurityOfficers'
    );

    expect(officersRequest.request.method).toBe('GET');
    officersRequest.flush([]);

    await fixture.whenStable();
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});