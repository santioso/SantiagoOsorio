import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-product-form-skeleton',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './product-form-skeleton.html',
  styleUrl: './product-form-skeleton.scss'
})
export class ProductFormSkeleton {
  skeletonFields = new Array(6).fill(0);
}
