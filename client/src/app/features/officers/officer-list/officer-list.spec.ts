import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  provideHttpClient
} from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting
} from '@angular/common/http/testing';

import { OfficerList } from './officer-list';

describe('OfficerList', () => {
  let component: OfficerList;
  let fixture: ComponentFixture<OfficerList>;
  let httpTestingController: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OfficerList],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    }).compileComponents();

    httpTestingController = TestBed.inject(HttpTestingController);

    fixture = TestBed.createComponent(OfficerList);
    component = fixture.componentInstance;

    fixture.detectChanges();

    const request = httpTestingController.expectOne(
      'https://localhost:5001/api/SecurityOfficers'
    );

    expect(request.request.method).toBe('GET');

    request.flush([]);

    await fixture.whenStable();
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});