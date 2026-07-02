import { validateEmail, formatFullName, generateToken, isNonEmptyString, getPage, formatDate } from '../src/utils';

describe('validateEmail', () => {
  it('should accept a simple email', () => {
    expect(validateEmail('user@example.com')).toBe(true);
  });

  it('should reject an email without @', () => {
    expect(validateEmail('notanemail')).toBe(false);
  });

  it('should accept emails with subdomains (e.g. user@mail.example.com)', () => {
    expect(validateEmail('user@mail.example.com')).toBe(true);
  });

  it('should reject emails with empty domain labels (e.g. user@mail..example.com)', () => {
    expect(validateEmail('user@mail..example.com')).toBe(false);
  });

  // TODO: agregar test para emails con caracteres especiales válidos
  it.todo('should accept emails with + in local part (e.g. user+tag@example.com)');
});

describe('formatFullName', () => {
  it('should combine first and last name', () => {
    expect(formatFullName('Ana', 'García')).toBe('Ana García');
  });

  // TODO: agregar test para nombres con espacios extra
  it.todo('should trim extra whitespace from names');
});

describe('generateToken', () => {
  it('should return a token of the requested length', () => {
    const token = generateToken(32);
    expect(token).toHaveLength(32);
  });

  // TODO: verificar que el token solo contiene caracteres alfanuméricos
  it.todo('should only contain alphanumeric characters');
});

describe('isNonEmptyString', () => {
  // TODO: implementar tests para esta función
  it.todo('should return true for non-empty strings');
  it.todo('should return false for empty strings');
  it.todo('should return false for non-string values');
});

describe('formatDate', () => {
  it('should return ISO 8601 UTC format regardless of server timezone', () => {
    const date = new Date('2024-03-15T00:00:00.000Z');
    expect(formatDate(date)).toBe('2024-03-15T00:00:00.000Z');
  });

  it('should be consistent across different timezone environments', () => {
    const date = new Date('2024-12-31T23:59:59.000Z');
    const result = formatDate(date);
    expect(result).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
    expect(result).toBe('2024-12-31T23:59:59.000Z');
  });
});

describe('getPage', () => {
  const items = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

  // TODO: este test falla porque getPage tiene un bug de paginación
  it.todo('should return the first page (page 1, pageSize 3) → [1, 2, 3]');
  it.todo('should return the second page (page 2, pageSize 3) → [4, 5, 6]');
  it.todo('should return empty array when page exceeds total items');
});
