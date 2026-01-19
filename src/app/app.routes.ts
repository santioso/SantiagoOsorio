import { Routes } from '@angular/router';
import { ProductList } from './presentation/pages/product-list/product-list';
import { ProductForm } from './presentation/pages/product-form/product-form';

export const routes: Routes = [
    { path: '', redirectTo: 'products', pathMatch: 'full' },
    { path: 'products', component: ProductList },
    { path: 'products/add', component: ProductForm },
    { path: 'products/edit/:id', component: ProductForm }
];
