import { Component, inject, signal, OnInit, DestroyRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Observable } from 'rxjs';
import { CreateProductUseCase } from '../../../domain/usecases/create-product.usecase';
import { UpdateProductUseCase } from '../../../domain/usecases/update-product.usecase';
import { VerifyProductUseCase } from '../../../domain/usecases/verify-product.usecase';
import { ProductStore } from '../../../core/store/product.store';
import { NotificationService } from '../../../core/services/notification.service';
import { ProductValidators } from '../../../core/validators/product.validators';
import { PRODUCT_FORM_MESSAGES, PRODUCT_NOTIFICATION_MESSAGES } from '../../../core/constants/product.constants';
import { ProductFormSkeleton } from '../../../core/components/skeletons/product-form-skeleton/product-form-skeleton';
import { Product } from '../../../domain/models/product.model';

@Component({
  selector: 'app-product-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, ProductFormSkeleton],
  templateUrl: './product-form.html',
  styleUrl: './product-form.scss'
})
export class ProductForm implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly createProductUseCase = inject(CreateProductUseCase);
  private readonly updateProductUseCase = inject(UpdateProductUseCase);
  private readonly verifyProductUseCase = inject(VerifyProductUseCase);
  private readonly productStore = inject(ProductStore);
  private readonly notificationService = inject(NotificationService);
  private readonly destroyRef = inject(DestroyRef);

  productForm: FormGroup;
  isSubmitting = signal(false);
  isEditMode = signal(false);
  productId = signal<string | null>(null);
  showSkeleton = signal<boolean>(true);

  readonly messages = PRODUCT_FORM_MESSAGES;

  private readonly SKELETON_DELAY_MS = 2000;

  constructor() {
    this.productForm = this.fb.group({
      id: [
        '',
        [Validators.required, Validators.minLength(3), Validators.maxLength(10)],
        [ProductValidators.idExistsValidator(this.verifyProductUseCase, () => this.isEditMode())]
      ],
      name: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(100)]],
      description: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(200)]],
      logo: ['', [Validators.required]],
      date_release: ['', [Validators.required, ProductValidators.dateReleaseValidator]],
      date_revision: [{ value: '', disabled: true }, [Validators.required]]
    });
  }

  ngOnInit(): void {
    this.showSkeleton.set(true);

    setTimeout(() => {
      this.route.paramMap
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe(params => {
          const id = params.get('id');
          if (id) {
            this.isEditMode.set(true);
            this.productId.set(id);
            this.loadProduct(id);
            this.productForm.get('id')?.disable();
            this.productForm.get('id')?.clearAsyncValidators();
          } else {
            this.showSkeleton.set(false);
          }
        });
    }, this.SKELETON_DELAY_MS);
  }

  loadProduct(id: string): void {
    const product = this.productStore.getProductById(id);

    if (product) {
      this.populateForm(product);
      this.showSkeleton.set(false);
    } else {
      this.productStore.loadProducts();
      const checkProduct = () => {
        const loadedProduct = this.productStore.getProductById(id);
        if (loadedProduct) {
          this.populateForm(loadedProduct);
          this.showSkeleton.set(false);
        } else {
          this.notificationService.showError(PRODUCT_NOTIFICATION_MESSAGES.NOT_FOUND);
          this.router.navigate(['/products']);
        }
      };

      setTimeout(checkProduct, 500);
    }
  }

  private populateForm(product: Product): void {
    const dateRelease = ProductValidators.formatDateForInput(product.date_release);
    const dateRevision = ProductValidators.formatDateForInput(product.date_revision);

    this.productForm.patchValue({
      id: product.id,
      name: product.name,
      description: product.description,
      logo: product.logo,
      date_release: dateRelease,
      date_revision: dateRevision
    });
  }

  onDateReleaseChange(): void {
    const releaseDateControl = this.productForm.get('date_release');
    const revisionDateControl = this.productForm.get('date_revision');

    if (releaseDateControl?.valid && releaseDateControl.value) {
      const releaseDate = new Date(releaseDateControl.value + 'T00:00:00');
      const revisionDate = ProductValidators.calculateRevisionDate(releaseDate);
      const formattedDate = ProductValidators.formatDateForInput(revisionDate);
      revisionDateControl?.setValue(formattedDate);
    } else {
      revisionDateControl?.setValue('');
    }
  }

  isFieldInvalid(field: string): boolean {
    const control = this.productForm.get(field);
    return !!(control && control.invalid && (control.dirty || control.touched));
  }

  onReset(): void {
    this.productForm.reset();
    if (this.isEditMode()) {
      const id = this.productId();
      if (id) {
        this.loadProduct(id);
      }
    }
  }

  onSubmit(): void {
    if (this.productForm.valid) {
      this.isSubmitting.set(true);
      const product: Product = this.productForm.getRawValue();

      let request$: Observable<Product>;

      if (this.isEditMode()) {
        request$ = this.updateProductUseCase.execute(product);
      } else {
        request$ = this.createProductUseCase.execute(product);
      }

      request$
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: (savedProduct) => {
            this.isSubmitting.set(false);

            if (this.isEditMode()) {
              this.productStore.updateProduct(savedProduct);
              this.notificationService.showSuccess(PRODUCT_NOTIFICATION_MESSAGES.UPDATED_SUCCESS);
            } else {
              this.productStore.addProduct(savedProduct);
              this.notificationService.showSuccess(PRODUCT_NOTIFICATION_MESSAGES.CREATED_SUCCESS);
            }

            this.router.navigate(['/products']);
          },
          error: () => {
            this.isSubmitting.set(false);
          }
        });
    } else {
      this.productForm.markAllAsTouched();
    }
  }
}
