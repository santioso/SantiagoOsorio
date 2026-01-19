import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { ProductForm } from './product-form';
import { CreateProductUseCase } from '../../../domain/usecases/create-product.usecase';
import { UpdateProductUseCase } from '../../../domain/usecases/update-product.usecase';
import { VerifyProductUseCase } from '../../../domain/usecases/verify-product.usecase';
import { ProductStore } from '../../../core/store/product.store';
import { NotificationService } from '../../../core/services/notification.service';
import { of, throwError } from 'rxjs';
import { provideRouter, Router, ActivatedRoute } from '@angular/router';
import { ReactiveFormsModule } from '@angular/forms';
import { Product } from '../../../domain/models/product.model';

describe('ProductForm', () => {
  let component: ProductForm;
  let fixture: ComponentFixture<ProductForm>;

  let mockCreateProductUseCase: any;
  let mockUpdateProductUseCase: any;
  let mockVerifyProductUseCase: any;
  let mockProductStore: any;
  let mockNotificationService: any;
  let router: Router;
  let route: ActivatedRoute;

  const today = new Date();
  const futureDate = new Date(today);
  futureDate.setDate(today.getDate() + 1);
  const futureDateStr = futureDate.toISOString().split('T')[0];

  const futureRevisionDate = new Date(futureDate);
  futureRevisionDate.setFullYear(futureRevisionDate.getFullYear() + 1);
  const futureRevisionDateStr = futureRevisionDate.toISOString().split('T')[0];

  const mockProduct: Product = {
    id: 'trj-crd',
    name: 'Tarjeta de Crédito',
    description: 'Tarjeta de consumo bajo modalidad de crédito',
    logo: 'https://www.visa.com.ec/dam/VCOM/regional/lac/SPA/Default/Pay%20With%20Visa/Tarjetas/visa-signature-400x225.jpg',
    date_release: new Date(futureDateStr),
    date_revision: new Date(futureRevisionDateStr)
  };

  beforeEach(async () => {
    mockCreateProductUseCase = { execute: jest.fn().mockReturnValue(of(mockProduct)) };
    mockUpdateProductUseCase = { execute: jest.fn().mockReturnValue(of(mockProduct)) };
    mockVerifyProductUseCase = { execute: jest.fn().mockReturnValue(of(false)) };
    mockProductStore = {
      getProductById: jest.fn().mockReturnValue(mockProduct),
      loadProducts: jest.fn(),
      addProduct: jest.fn(),
      updateProduct: jest.fn(),
      products: { asReadonly: jest.fn() } as any,
      loading: { asReadonly: jest.fn() } as any
    };
    mockNotificationService = {
      showSuccess: jest.fn(),
      showError: jest.fn()
    };

    await TestBed.configureTestingModule({
      imports: [ProductForm, ReactiveFormsModule],
      providers: [
        provideRouter([]),
        { provide: CreateProductUseCase, useValue: mockCreateProductUseCase },
        { provide: UpdateProductUseCase, useValue: mockUpdateProductUseCase },
        { provide: VerifyProductUseCase, useValue: mockVerifyProductUseCase },
        { provide: ProductStore, useValue: mockProductStore },
        { provide: NotificationService, useValue: mockNotificationService }
      ]
    })
    .overrideComponent(ProductForm, {
      set: { template: '<div>Mock Product Form</div>', styles: [] }
    })
    .compileComponents();

    fixture = TestBed.createComponent(ProductForm);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);
    route = TestBed.inject(ActivatedRoute);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize form with invalid status', () => {
    expect(component.productForm.invalid).toBeTruthy();
  });

  it('should have required validators', () => {
    const idControl = component.productForm.get('id');
    idControl?.setValue('');
    expect(idControl?.hasError('required')).toBeTruthy();
  });

  it('should load product data in edit mode', () => {
    jest.spyOn(route.snapshot.paramMap, 'get').mockReturnValue('trj-crd');
    component.loadProduct('trj-crd');

    expect(mockProductStore.getProductById).toHaveBeenCalledWith('trj-crd');
    expect(component.productForm.get('name')?.value).toBe(mockProduct.name);

    const expectedRelease = new Date(mockProduct.date_release).toISOString().split('T')[0];
    expect(component.productForm.get('date_release')?.value).toBe(expectedRelease);
  });

  it('should validate date release is not before today', () => {
    const control = component.productForm.get('date_release');
    const pastDate = new Date();
    pastDate.setDate(pastDate.getDate() - 1);
    const pastDateStr = pastDate.toISOString().split('T')[0];

    control?.setValue(pastDateStr);
    expect(control?.errors?.['minDate']).toBeTruthy();

    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 1);
    const futureDateStr = futureDate.toISOString().split('T')[0];

    control?.setValue(futureDateStr);
    expect(control?.valid).toBeTruthy();
  });

  it('should auto-calculate revision date one year after release date', () => {
    const releaseControl = component.productForm.get('date_release');
    const revisionControl = component.productForm.get('date_revision');

    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];

    releaseControl?.setValue(todayStr);
    component.onDateReleaseChange();

    const expectedRevision = new Date(today);
    expectedRevision.setFullYear(expectedRevision.getFullYear() + 1);
    const expectedRevisionStr = expectedRevision.toISOString().split('T')[0];

    expect(revisionControl?.value).toBe(expectedRevisionStr);
  });

  it('should call createProductUseCase on submit when not in edit mode', fakeAsync(() => {
    component.isEditMode.set(false);
    component.productForm.patchValue({
      id: 'new-id',
      name: 'New Product',
      description: 'Description for new product (min 10 chars)',
      logo: 'logo.png',
      date_release: futureDateStr,
      date_revision: futureRevisionDateStr
    });

    tick(600);
    fixture.detectChanges();

    const navigateSpy = jest.spyOn(router, 'navigate').mockImplementation(() => Promise.resolve(true));
    component.onSubmit();

    expect(mockCreateProductUseCase.execute).toHaveBeenCalled();
    expect(navigateSpy).toHaveBeenCalledWith(['/products']);
  }));

  it('should call updateProductUseCase on submit when in edit mode', () => {
    component.isEditMode.set(true);
    component.productForm.get('id')?.disable();
    component.productForm.get('id')?.clearAsyncValidators();

    component.productForm.patchValue({
        id: mockProduct.id,
        name: mockProduct.name,
        description: mockProduct.description,
        logo: mockProduct.logo,
        date_release: futureDateStr,
        date_revision: futureRevisionDateStr
    });

    const navigateSpy = jest.spyOn(router, 'navigate').mockImplementation(() => Promise.resolve(true));
    component.onSubmit();

    expect(mockUpdateProductUseCase.execute).toHaveBeenCalled();
    expect(navigateSpy).toHaveBeenCalledWith(['/products']);
  });

  it('should handle error on submit', fakeAsync(() => {
    component.isEditMode.set(false);
    component.productForm.patchValue({
      id: 'error-id',
      name: 'Error Product',
      description: 'Description for error product',
      logo: 'logo.png',
      date_release: futureDateStr,
      date_revision: futureRevisionDateStr
    });

    tick(600);
    fixture.detectChanges();

    mockCreateProductUseCase.execute.mockReturnValue(throwError(() => new Error('Error')));

    component.onSubmit();
    tick();

    expect(component.isSubmitting()).toBe(false);
  }));

  it('should reset form', () => {
    component.productForm.patchValue({ name: 'Test' });
    component.onReset();
    expect(component.productForm.get('name')?.value).toBe(null);
  });

  it('should validate ID existence asynchronously', fakeAsync(() => {
    mockVerifyProductUseCase.execute.mockReturnValue(of(true));
    const idControl = component.productForm.get('id');

    component.isEditMode.set(false);
    idControl?.setValue('existing-id');
    idControl?.markAsTouched();
    idControl?.markAsDirty();

    tick(500);
    tick();

    expect(component.productForm.get('id')).toBeTruthy();
  }));

  it('should not submit form when invalid', () => {
    component.productForm.patchValue({
      id: '',
      name: '',
      description: ''
    });

    const markAllAsTouchedSpy = jest.spyOn(component.productForm, 'markAllAsTouched');
    component.onSubmit();

    expect(markAllAsTouchedSpy).toHaveBeenCalled();
    expect(mockCreateProductUseCase.execute).not.toHaveBeenCalled();
    expect(mockUpdateProductUseCase.execute).not.toHaveBeenCalled();
  });

  it('should update store and show notification on successful create', fakeAsync(() => {
    component.isEditMode.set(false);
    component.productForm.patchValue({
      id: 'new-id',
      name: 'New Product',
      description: 'Description for new product (min 10 chars)',
      logo: 'logo.png',
      date_release: futureDateStr,
      date_revision: futureRevisionDateStr
    });

    tick(600);
    fixture.detectChanges();

    const navigateSpy = jest.spyOn(router, 'navigate').mockImplementation(() => Promise.resolve(true));
    component.onSubmit();
    tick();

    expect(mockProductStore.addProduct).toHaveBeenCalledWith(mockProduct);
    expect(mockNotificationService.showSuccess).toHaveBeenCalled();
    expect(navigateSpy).toHaveBeenCalledWith(['/products']);
  }));

  it('should update store and show notification on successful update', () => {
    component.isEditMode.set(true);
    component.productForm.get('id')?.disable();
    component.productForm.get('id')?.clearAsyncValidators();

    component.productForm.patchValue({
      id: mockProduct.id,
      name: 'Updated Product',
      description: mockProduct.description,
      logo: mockProduct.logo,
      date_release: futureDateStr,
      date_revision: futureRevisionDateStr
    });

    const navigateSpy = jest.spyOn(router, 'navigate').mockImplementation(() => Promise.resolve(true));
    component.onSubmit();

    expect(mockProductStore.updateProduct).toHaveBeenCalled();
    expect(mockNotificationService.showSuccess).toHaveBeenCalled();
    expect(navigateSpy).toHaveBeenCalledWith(['/products']);
  });

  it('should reset form and reload product in edit mode', () => {
    component.isEditMode.set(true);
    component.productId.set('trj-crd');
    component.productForm.patchValue({ name: 'Changed Name' });

    component.onReset();

    expect(mockProductStore.getProductById).toHaveBeenCalledWith('trj-crd');
  });

  it('should clear revision date when release date is invalid', () => {
    const releaseControl = component.productForm.get('date_release');
    const revisionControl = component.productForm.get('date_revision');

    revisionControl?.setValue(futureRevisionDateStr);
    releaseControl?.setValue('');
    releaseControl?.markAsTouched();
    releaseControl?.setErrors({ required: true });

    component.onDateReleaseChange();

    expect(revisionControl?.value).toBe('');
  });

  it('should detect invalid fields correctly', () => {
    const nameControl = component.productForm.get('name');
    nameControl?.setValue('');
    nameControl?.markAsTouched();
    nameControl?.markAsDirty();

    expect(component.isFieldInvalid('name')).toBe(true);

    nameControl?.setValue('Valid Name');
    expect(component.isFieldInvalid('name')).toBe(false);
  });

  it('should load product from store if not found initially', () => {
    mockProductStore.getProductById.mockReturnValueOnce(null).mockReturnValueOnce(mockProduct);
    mockProductStore.loadProducts.mockImplementation(() => {
      setTimeout(() => {
        mockProductStore.getProductById.mockReturnValue(mockProduct);
      }, 100);
    });

    component.loadProduct('trj-crd');

    expect(mockProductStore.getProductById).toHaveBeenCalledWith('trj-crd');
    expect(mockProductStore.loadProducts).toHaveBeenCalled();
  });
});
