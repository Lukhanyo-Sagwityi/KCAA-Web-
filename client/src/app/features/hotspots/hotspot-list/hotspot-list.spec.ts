import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  provideHttpClient
} from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting
} from '@angular/common/http/testing';

import { HotspotList } from './hotspot-list';

describe('HotspotList', () => {
  let component: HotspotList;
  let fixture: ComponentFixture<HotspotList>;
  let httpTestingController: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HotspotList],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    }).compileComponents();

    httpTestingController = TestBed.inject(HttpTestingController);

    fixture = TestBed.createComponent(HotspotList);
    component = fixture.componentInstance;

    fixture.detectChanges();

    const request = httpTestingController.expectOne(
      'https://localhost:5001/api/Hotspots'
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