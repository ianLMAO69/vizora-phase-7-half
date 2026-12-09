import React from 'react';
import type { UserRole } from '../../types';

export interface SellerRouteGuardProps {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
}

/**
 * Architectural route boundary for Phase 7 JWT authentication & role enforcement.
 * Phase 6 operates strictly in unauthenticated frontend demo mode; no real session
 * check or credential enforcement exists yet.
 */
export const SellerRouteGuard: React.FC<SellerRouteGuardProps> = ({
  children,
  allowedRoles = ['seller', 'admin'],
}) => {
  // Phase 7 integration point: check auth token and user.role against allowedRoles.
  void allowedRoles;

  return <>{children}</>;
};

export default SellerRouteGuard;
