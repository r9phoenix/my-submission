import * as productModel from '../models/product.model';
import { Product } from '../models/product.model';
import { CreateProductInput, UpdateStatusInput } from '../schemas/product.schema';

// A small custom error class so the controller/error-handler can
// distinguish "not found" from other failures and map it to the
// correct HTTP status — instead of throwing generic Error objects
// that all collapse to 500.
export class NotFoundError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'NotFoundError';
  }
}


export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ValidationError';
  }
}

export function getAllProducts(): Product[] {
  return productModel.findAll();
}

export function getProductById(id: string): Product {
  const product = productModel.findById(id);
  if (!product) {
    throw new NotFoundError(`Product with id ${id} not found`);   
  }
  return product;
}

export function createProduct(
  data: CreateProductInput
): Product {
  // Business rule lives here, not in the model or controller:
  // price must be non-negative regardless of what the schema layer
  // already checked at the HTTP boundary.
  if (data.price < 0) {
    throw new ValidationError('Price cannot be negative');
  }

  return productModel.create(data);
}

export function updateProductStatus(
  id: string,
  status: UpdateStatusInput['status']
): Product {
  const updated = productModel.updateStatus(id, status);
  if (!updated) {
    throw new NotFoundError(`Product with id ${id} not found`);
  }
  return updated;
}