/**
 * =========================================================================
 * TEMPORARY MOCK DATA — Vizora Seller Portal (Phase 6)
 * All statistics, orders, and 3D processing progress are frontend-only
 * demonstration data until the FastAPI backend is connected in Phase 7/8.
 * =========================================================================
 */

import type { Order, Product, ProcessingStatus } from '../types';
import { MOCK_PRODUCTS } from './mockData';

export interface SellerProfileMock {
  id: string;
  storeName: string;
  ownerName: string;
  email: string;
  isDemoSession: boolean;
}

export const MOCK_SELLER_PROFILE: SellerProfileMock = {
  id: 'seller-nordic-studio',
  storeName: 'Nordic Atelier (Demo Workspace)',
  ownerName: 'Seller Demo Account',
  email: 'seller-demo@vizora.local',
  isDemoSession: true,
};

/**
 * Initial seller catalog seeded from existing platform mock products.
 * Kept mutable in SellerContext for Phase 6 CRUD/publish prototyping.
 */
export const INITIAL_SELLER_PRODUCTS: Product[] = MOCK_PRODUCTS.map((product) => ({
  ...product,
}));

export const MOCK_SELLER_ORDERS: Order[] = [
  {
    id: 'ord-demo-101',
    orderNumber: 'VZ-DEMO-1042',
    userId: 'cust-demo-1',
    items: [
      {
        id: 'item-1',
        productId: 'prod-01',
        title: 'Aura Lounge Chair & Ottoman',
        price: 840,
        currency: 'USD',
        quantity: 1,
        imageUrl: MOCK_PRODUCTS[0].images[0],
        has3D: true,
      },
    ],
    subtotal: 840,
    shipping: 0,
    total: 840,
    currency: 'USD',
    status: 'processing',
    createdAt: '2026-10-10T09:15:00Z',
    shippingAddress: {
      fullName: 'Demo Buyer (Mock)',
      street: '100 Sample Boulevard',
      city: 'Seattle',
      state: 'WA',
      postalCode: '98101',
      country: 'United States',
    },
  },
  {
    id: 'ord-demo-102',
    orderNumber: 'VZ-DEMO-1041',
    userId: 'cust-demo-2',
    items: [
      {
        id: 'item-2',
        productId: 'prod-02',
        title: 'Komorebi Fluted Ceramic Pendant',
        price: 195,
        currency: 'USD',
        quantity: 2,
        imageUrl: MOCK_PRODUCTS[1].images[0],
        has3D: true,
      },
    ],
    subtotal: 390,
    shipping: 18,
    total: 408,
    currency: 'USD',
    status: 'shipped',
    createdAt: '2026-10-08T16:40:00Z',
    shippingAddress: {
      fullName: 'Sample Customer (Mock)',
      street: '420 Design Way',
      city: 'Austin',
      state: 'TX',
      postalCode: '78701',
      country: 'United States',
    },
  },
  {
    id: 'ord-demo-103',
    orderNumber: 'VZ-DEMO-1039',
    userId: 'cust-demo-3',
    items: [
      {
        id: 'item-3',
        productId: 'prod-06',
        title: 'Helios Articulated Desk Lamp',
        price: 275,
        currency: 'USD',
        quantity: 1,
        imageUrl: MOCK_PRODUCTS[5].images[0],
        has3D: true,
      },
    ],
    subtotal: 275,
    shipping: 15,
    total: 290,
    currency: 'USD',
    status: 'delivered',
    createdAt: '2026-10-04T11:20:00Z',
    shippingAddress: {
      fullName: 'Test Account (Mock)',
      street: '78 Studio Street',
      city: 'Brooklyn',
      state: 'NY',
      postalCode: '11201',
      country: 'United States',
    },
  },
];

export const SAMPLE_3D_MODEL_OPTIONS: Array<{
  label: string;
  url: string;
  dimensions: { width: number; height: number; depth: number };
  polygonCount: number;
}> = [
  {
    label: 'Sample Chair Mesh (/models/chair.glb)',
    url: '/models/chair.glb',
    dimensions: { width: 85, height: 82, depth: 88 },
    polygonCount: 42800,
  },
  {
    label: 'Sample Lantern Mesh (/models/lantern.glb)',
    url: '/models/lantern.glb',
    dimensions: { width: 28, height: 42, depth: 28 },
    polygonCount: 28400,
  },
  {
    label: 'Sample Helmet Mesh (/models/helmet.glb)',
    url: '/models/helmet.glb',
    dimensions: { width: 19, height: 21, depth: 8 },
    polygonCount: 45000,
  },
];

export const PROCESSING_STATUS_LABELS: Record<ProcessingStatus, string> = {
  idle: 'Not Submitted',
  validating: 'Validating Media',
  extracting_frames: 'Extracting Keyframes',
  reconstructing: 'Reconstructing Mesh',
  optimizing: 'Optimizing GLB',
  ready: '3D Ready',
  failed: 'Processing Failed',
};
