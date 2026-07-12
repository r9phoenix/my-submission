import {
  productListResponseSchema,
  productResponseSchema,
  type Product,
} from './schemas/product.schema';

// Every dashboard API call must go through this file — no raw fetch()
// in components. Centralizing it here means auth handling, base URL,
// and response validation are defined exactly once.

const API_URL = process.env.NEXT_PUBLIC_API_URL;

if (!API_URL) {
  // Fails loudly at build/runtime rather than silently calling
  // "undefined/api/products" in the browser.
  throw new Error('NEXT_PUBLIC_API_URL is not set');
}

// Distinct error types so callers (the page component) can branch
// on what actually went wrong, instead of parsing error strings.
export class UnauthorizedError extends Error {
  constructor(message = 'Unauthorized') {
    super(message);
    this.name = 'UnauthorizedError';
  }
}

export class ForbiddenError extends Error {
  constructor(message = 'Forbidden') {
    super(message);
    this.name = 'ForbiddenError';
  }
}

export class ApiError extends Error {
  constructor(message = 'API request failed') {
    super(message);
    this.name = 'ApiError';
  }
}

export class ValidationError extends Error {
  constructor(message = 'Response did not match expected shape') {
    super(message);
    this.name = 'ValidationError';
  }
}

// Placeholder token source. In this project, dashboard auth (Clerk)
// and API auth (this JWT) are intentionally separate — see README
// assumptions. This should be replaced with a securely stored token
// in a real deployment, not a hardcoded string.
function getApiToken(): string {
  const token = process.env.NEXT_PUBLIC_API_TOKEN;
  if (!token) {
    throw new Error('NEXT_PUBLIC_API_TOKEN is not set');
  }
  return token;
}

async function handleResponse(res: Response): Promise<unknown> {
  if (res.status === 401) {
    throw new UnauthorizedError();
  }
  if (res.status === 403) {
    throw new ForbiddenError();
  }
  if (!res.ok) {
    throw new ApiError(`Request failed with status ${res.status}`);
  }
  return res.json();
}

export async function fetchProducts(): Promise<Product[]> {
  const res = await fetch(`${API_URL}/api/products`, {
    headers: {
      Authorization: `Bearer ${getApiToken()}`,
    },
    cache: 'no-store',
  });

  const json = await handleResponse(res);

  const parsed = productListResponseSchema.safeParse(json);
  if (!parsed.success) {
    throw new ValidationError(parsed.error.message);
  }

  return parsed.data.data;
}

export async function fetchProductById(id: string): Promise<Product> {
  const res = await fetch(`${API_URL}/api/products/${id}`, {
    headers: {
      Authorization: `Bearer ${getApiToken()}`,
    },
    cache: 'no-store',
  });

  const json = await handleResponse(res);

  const parsed = productResponseSchema.safeParse(json);
  if (!parsed.success) {
    throw new ValidationError(parsed.error.message);
  }

  return parsed.data.data;
}