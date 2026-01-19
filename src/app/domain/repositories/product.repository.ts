import { Observable } from 'rxjs';
import { Product } from '../models/product.model';

export abstract class ProductRepository {
    abstract getProducts(): Observable<Product[]>;
    abstract createProduct(product: Product): Observable<Product>;
    abstract updateProduct(product: Product): Observable<Product>;
    abstract deleteProduct(id: string): Observable<void>;
    abstract verifyProduct(id: string): Observable<boolean>;
}
