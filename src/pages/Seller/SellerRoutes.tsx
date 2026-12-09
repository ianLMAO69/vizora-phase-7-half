import React from 'react';
import { Routes, Route, Navigate, useParams } from 'react-router-dom';
import { SellerRouteGuard } from './SellerRouteGuard';
import { SellerProvider } from './SellerContext';
import { SellerLayout } from './SellerLayout';
import { SellerDashboardPage } from './SellerDashboardPage';
import { SellerProductsPage } from './SellerProductsPage';
import { SellerProductFormPage } from './SellerProductFormPage';
import { SellerOrdersPage } from './SellerOrdersPage';

const KeyedSellerProductForm: React.FC = () => {
  const { productId } = useParams<{ productId: string }>();
  return <SellerProductFormPage key={productId || 'new'} />;
};

export interface SellerRoutesProps {
  onToast?: (message: string) => void;
}

export const SellerRoutes: React.FC<SellerRoutesProps> = ({ onToast }) => {
  return (
    <SellerRouteGuard>
      <SellerProvider onToast={onToast}>
        <Routes>
          <Route element={<SellerLayout />}>
            <Route index element={<SellerDashboardPage />} />
            <Route path="products" element={<SellerProductsPage />} />
            <Route path="products/new" element={<KeyedSellerProductForm />} />
            <Route path="products/:productId/edit" element={<KeyedSellerProductForm />} />
            <Route path="orders" element={<SellerOrdersPage />} />
            <Route path="*" element={<Navigate to="/seller" replace />} />
          </Route>
        </Routes>
      </SellerProvider>
    </SellerRouteGuard>
  );
};

export default SellerRoutes;
