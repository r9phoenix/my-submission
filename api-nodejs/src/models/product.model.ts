// The core data shape. This is the "source of truth" type for a Product
// as it exists in storage — separate from the Zod schemas in /schemas,
// which validate incoming requests (create/update payloads).
export interface Product {
    id: string;
    name: string;
    description: string;
    price: number;
    status: 'active' | 'inactive' | 'discontinued';
    createdAt: string; // ISO timestamp
    updatedAt: string; // ISO timestamp
  }
  
  // In-memory store. Swappable for a real DB later without touching
  // the service or controller layers — they only ever talk to the
  // functions exported below, never to this array directly.
  let products: Product[] = [
    {
      id: '1',
      name: 'Wireless Mouse',
      description: 'Ergonomic wireless mouse with USB receiver',
      price: 24.99,
      status: 'active',
      createdAt: '2026-01-10T09:00:00.000Z',
      updatedAt: '2026-01-10T09:00:00.000Z',
    },
    {
      id: '2',
      name: 'Mechanical Keyboard',
      description: 'RGB backlit mechanical keyboard, blue switches',
      price: 79.99,
      status: 'active',
      createdAt: '2026-01-11T10:30:00.000Z',
      updatedAt: '2026-01-11T10:30:00.000Z',
    },
    {
      id: '3',
      name: 'USB-C Hub',
      description: '7-in-1 USB-C hub with HDMI and SD card reader',
      price: 34.5,
      status: 'discontinued',
      createdAt: '2026-01-12T14:15:00.000Z',
      updatedAt: '2026-02-01T08:00:00.000Z',
    },
  ];
  
  // --- Data access functions ---
  // These are intentionally dumb: no validation, no business rules.
  // That logic belongs in the service layer. This file only knows
  // how to read/write the underlying store.
  
  export function findAll(): Product[] {
    return products;
  }
  
  export function findById(id: string): Product | undefined {
    return products.find((p) => p.id === id);
  }
  
  export function create(data: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>): Product {
    const now = new Date().toISOString();
    const newProduct: Product = {
      id: String(products.length + 1 + Date.now()), // simple unique-enough id for demo purposes
      ...data,
      createdAt: now,
      updatedAt: now,
    };
    products.push(newProduct);
    return newProduct;
  }
  
  export function updateStatus(id: string, status: Product['status']): Product | undefined {
    const product = findById(id);
    if (!product) return undefined;
  
    product.status = status;
    product.updatedAt = new Date().toISOString();
    return product;
  }