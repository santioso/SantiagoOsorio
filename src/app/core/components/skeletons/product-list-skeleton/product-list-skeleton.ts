import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-product-list-skeleton',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './product-list-skeleton.html',
  styleUrl: './product-list-skeleton.scss'
})
export class ProductListSkeleton {
  skeletonRows = new Array(5).fill(0);
}
