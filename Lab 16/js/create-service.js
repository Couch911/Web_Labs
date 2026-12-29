import { API_BASE_URL } from './config.js';
import { createHttpService } from './http-service.js';
import { createMockService, readMockOptions } from './mock-service.js';
export function createService(source, mockSearch = '') {
    switch (source) {
        case 'api':
            return createHttpService(API_BASE_URL);
        case 'mock':
            return createMockService(readMockOptions(mockSearch));
    }
}
//# sourceMappingURL=create-service.js.map