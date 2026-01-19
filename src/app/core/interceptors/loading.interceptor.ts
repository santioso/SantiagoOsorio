import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { finalize } from 'rxjs';
import { LoadingService } from '../services/loading.service';

export const loadingInterceptor: HttpInterceptorFn = (req, next) => {
  const loadingService = inject(LoadingService);
  const requestKey = `${req.method}-${req.url}`;

  loadingService.setLoading(requestKey, true);

  return next(req).pipe(
    finalize(() => {
      loadingService.setLoading(requestKey, false);
    })
  );
};
