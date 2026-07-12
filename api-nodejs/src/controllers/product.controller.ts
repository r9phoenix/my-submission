import { Request, Response, NextFunction } from 'express';
import * as productService from '../services/product.service';
import { NotFoundError, ValidationError } from '../services/product.service';

export function getAllProducts(req: Request, res: Response, next: NextFunction): void {
  try {
    const products = productService.getAllProducts();
    res.status(200).json({ data: products });
  } catch (err) {
    next(err);
  }
}

export function getProductById(req: Request, res: Response, next: NextFunction): void {
  try {
    const product = productService.getProductById(req.params.id);
    res.status(200).json({ data: product });
  } catch (err) {
    if (err instanceof NotFoundError) {
      res.status(404).json({ error: err.message });
      return;
    }
    next(err);
  }
}

export function createProduct(req: Request, res: Response, next: NextFunction): void {
  try {
    // req.body is already validated + shaped by Zod middleware by the
    // time it reaches here — the controller trusts it and doesn't
    // re-check individual fields.
    const product = productService.createProduct(req.body);
    res.status(201).json({ data: product });
  } catch (err) {
    if (err instanceof ValidationError) {
      res.status(400).json({ error: err.message });
      return;
    }
    next(err);
  }
}

export function updateProductStatus(req: Request, res: Response, next: NextFunction): void {
  try {
    const { status } = req.body;
    const product = productService.updateProductStatus(req.params.id, status);
    res.status(200).json({ data: product });
  } catch (err) {
    if (err instanceof NotFoundError) {
      res.status(404).json({ error: err.message });
      return;
    }
    next(err);
  }
}