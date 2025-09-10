import { TestBed } from '@angular/core/testing';

import { DetaisService } from './detais.service';

describe('DetaisService', () => {
  let service: DetaisService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(DetaisService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
