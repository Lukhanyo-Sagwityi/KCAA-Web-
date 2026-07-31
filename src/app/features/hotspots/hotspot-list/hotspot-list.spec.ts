import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HotspotList } from './hotspot-list';

describe('HotspotList', () => {
  let component: HotspotList;
  let fixture: ComponentFixture<HotspotList>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HotspotList],
    }).compileComponents();

    fixture = TestBed.createComponent(HotspotList);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
