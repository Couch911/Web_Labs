import { API_BASE_URL, type DataSource } from './config.js';
import type { MovieService } from './movie-service.js';
import { createHttpService } from './http-service.js';
import { createMockService, readMockOptions } from './mock-service.js';

export function createService(
  source: DataSource,
  mockSearch = '',
): MovieService {
  switch (source) {
    case 'api':
      return createHttpService(API_BASE_URL);
    case 'mock':
      return createMockService(readMockOptions(mockSearch));
  }
}
