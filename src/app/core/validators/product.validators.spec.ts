import { AbstractControl } from '@angular/forms';
import { ProductValidators } from './product.validators';

describe('ProductValidators', () => {
  describe('dateReleaseValidator', () => {
    const createControl = (value: string | null): AbstractControl => {
      return {
        value,
        errors: null
      } as AbstractControl;
    };

    it('should return null when control value is empty', () => {
      const control = createControl('');
      const result = ProductValidators.dateReleaseValidator(control);
      expect(result).toBeNull();
    });

    it('should return null when date is today', () => {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const control = createControl(today.toISOString().split('T')[0]);

      const result = ProductValidators.dateReleaseValidator(control);
      expect(result).toBeNull();
    });

    it('should return null when date is in the future', () => {
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + 1);
      const control = createControl(futureDate.toISOString().split('T')[0]);

      const result = ProductValidators.dateReleaseValidator(control);
      expect(result).toBeNull();
    });

    it('should return error when date is in the past', () => {
      const pastDate = new Date();
      pastDate.setDate(pastDate.getDate() - 1);
      const control = createControl(pastDate.toISOString().split('T')[0]);

      const result = ProductValidators.dateReleaseValidator(control);
      expect(result).not.toBeNull();
      expect(result?.['minDate']).toBeDefined();
    });
  });

  describe('calculateRevisionDate', () => {
    it('should calculate revision date as one year after release date', () => {
      const releaseDate = new Date(2024, 0, 1);
      const revisionDate = ProductValidators.calculateRevisionDate(releaseDate);

      expect(revisionDate.getFullYear()).toBe(2025);
      expect(revisionDate.getMonth()).toBe(0);
      expect(revisionDate.getDate()).toBe(1);
    });

    it('should handle leap year correctly', () => {
      const releaseDate = new Date(2024, 1, 29);
      const revisionDate = ProductValidators.calculateRevisionDate(releaseDate);

      expect(revisionDate.getFullYear()).toBe(2025);
      expect(revisionDate.getMonth()).toBe(2);
      expect(revisionDate.getDate()).toBe(1);
    });
  });

  describe('formatDateForInput', () => {
    it('should format Date object to YYYY-MM-DD', () => {
      const date = new Date('2024-03-15T10:30:00');
      const formatted = ProductValidators.formatDateForInput(date);

      expect(formatted).toBe('2024-03-15');
    });

    it('should format date string to YYYY-MM-DD', () => {
      const dateString = '2024-12-25';
      const formatted = ProductValidators.formatDateForInput(dateString);

      expect(formatted).toBe('2024-12-25');
    });
  });
});
