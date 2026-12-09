import { createContext, useContext } from 'react';
import type { Product, Order, ReconstructionJob } from '../../types';
import type { SellerProfileMock } from '../../data/sellerMockData';

export interface SellerProductInput {
  title: string;
  description: string;
  price: number;
  category: string;
  stockCount: number;
  images: string[];
  videoUrl?: string;
  modelUrl?: string;
  isPublished: boolean;
}

export interface SellerContextValue {
  sellerProfile: SellerProfileMock;
  products: Product[];
  orders: Order[];
  jobsByProductId: Record<string, ReconstructionJob>;
  isLoading: boolean;
  loadError: string | null;
  refreshProducts: (simulateFailure?: boolean) => void;
  addProduct: (input: SellerProductInput) => Product;
  updateProduct: (productId: string, input: SellerProductInput) => Product | null;
  togglePublish: (productId: string) => void;
  deleteProduct: (productId: string) => void;
  startSimulatedReconstruction: (productId: string, videoUrl: string, attachedModelUrl?: string) => void;
  simulateReconstructionFailure: (productId: string, reason?: string) => void;
  retryReconstruction: (productId: string) => void;
  clearJobForProduct: (productId: string) => void;
}

export const SellerContext = createContext<SellerContextValue | null>(null);

export function useSeller(): SellerContextValue {
  const ctx = useContext(SellerContext);
  if (!ctx) {
    throw new Error('useSeller must be used within a SellerProvider');
  }
  return ctx;
}
