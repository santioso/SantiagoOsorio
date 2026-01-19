import { AbstractControl, ValidationErrors, AsyncValidatorFn } from '@angular/forms';
import { Observable, timer, of } from 'rxjs';
import { map, switchMap, catchError } from 'rxjs/operators';
import { VerifyProductUseCase } from '../../domain/usecases/verify-product.usecase';

export class ProductValidators {
  static dateReleaseValidator(control: AbstractControl): ValidationErrors | null {
    if (!control.value) {
      return null;
    }

    const inputDate = new Date(control.value + 'T00:00:00');
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (inputDate < today) {
      return { minDate: { value: control.value, message: 'Debe ser igual o mayor a la fecha actual' } };
    }

    return null;
  }

  static idExistsValidator(
    verifyProductUseCase: VerifyProductUseCase,
    isEditMode: () => boolean
  ): AsyncValidatorFn {
    return (control: AbstractControl): Observable<ValidationErrors | null> => {
      if (!control.value || isEditMode()) {
        return of(null);
      }

      return timer(500).pipe(
        switchMap(() => verifyProductUseCase.execute(control.value)),
        map(exists => (exists ? { idExists: { value: control.value, message: 'El ID ya existe' } } : null)),
        catchError(() => of(null))
      );
    };
  }

  static calculateRevisionDate(releaseDate: Date): Date {
    const revisionDate = new Date(releaseDate);
    revisionDate.setFullYear(revisionDate.getFullYear() + 1);
    return revisionDate;
  }

  static formatDateForInput(date: Date | string): string {
    const dateObj = date instanceof Date ? date : new Date(date);
    return dateObj.toISOString().split('T')[0];
  }
}
