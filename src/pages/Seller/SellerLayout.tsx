import React from 'react';
import { NavLink, Outlet, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  PlusCircle,
  ShoppingCart,
  ShieldAlert,
  Store,
  ArrowUpRight,
} from 'lucide-react';
import { Badge, Button } from '../../components/ui';
import { useSeller } from './useSeller';
import './SellerLayout.css';

export const SellerLayout: React.FC = () => {
  const { sellerProfile, products } = useSeller();

  const pending3DCount = products.filter(
    (p) =>
      p.model3d &&
      ['validating', 'extracting_frames', 'reconstructing', 'optimizing'].includes(
        p.model3d.status
      )
  ).length;

  return (
    <div className="vizora-seller-shell">
      {/* Desktop Sidebar / Mobile Navigation */}
      <aside className="vizora-seller-sidebar" aria-label="Seller Portal Navigation">
        <div className="vizora-seller-sidebar__brand">
          <div className="vizora-seller-sidebar__avatar">
            <Store size={18} />
          </div>
          <div className="vizora-seller-sidebar__meta">
            <span className="vizora-seller-sidebar__store">{sellerProfile.storeName}</span>
            <span className="vizora-seller-sidebar__role">Seller Studio &bull; Phase 6 UI</span>
          </div>
        </div>

        <nav className="vizora-seller-nav" aria-label="Seller sections">
          <NavLink
            to="/seller"
            end
            className={({ isActive }) =>
              `vizora-seller-nav__link ${isActive ? 'vizora-seller-nav__link--active' : ''}`
            }
          >
            <LayoutDashboard size={17} />
            <span>Dashboard</span>
          </NavLink>

          <NavLink
            to="/seller/products"
            end
            className={({ isActive }) =>
              `vizora-seller-nav__link ${isActive ? 'vizora-seller-nav__link--active' : ''}`
            }
          >
            <Package size={17} />
            <span>Products</span>
            <span className="vizora-seller-nav__count">{products.length}</span>
          </NavLink>

          <NavLink
            to="/seller/products/new"
            className={({ isActive }) =>
              `vizora-seller-nav__link ${isActive ? 'vizora-seller-nav__link--active' : ''}`
            }
          >
            <PlusCircle size={17} />
            <span>Add Product &amp; 3D</span>
          </NavLink>

          <NavLink
            to="/seller/orders"
            className={({ isActive }) =>
              `vizora-seller-nav__link ${isActive ? 'vizora-seller-nav__link--active' : ''}`
            }
          >
            <ShoppingCart size={17} />
            <span>Orders (Mock)</span>
          </NavLink>
        </nav>

        <div className="vizora-seller-sidebar__notice">
          <div className="flex items-center gap-2" style={{ marginBottom: '6px' }}>
            <ShieldAlert size={15} className="text-accent" />
            <Badge variant="warning" size="sm">
              Demo Mode
            </Badge>
          </div>
          <p className="text-xs text-muted" style={{ margin: 0, lineHeight: 1.45 }}>
            Authentication &amp; backend persistence are scheduled for Phase 7. Changes here stay
            in local browser state.
          </p>
          {pending3DCount > 0 && (
            <p className="text-xs text-accent" style={{ marginTop: '8px', fontWeight: 600 }}>
              {pending3DCount} simulated 3D job{pending3DCount > 1 ? 's' : ''} active
            </p>
          )}
        </div>

        <div className="vizora-seller-sidebar__footer">
          <Link to="/studio" style={{ width: '100%' }}>
            <Button
              variant="outline"
              size="sm"
              style={{ width: '100%' }}
              rightIcon={<ArrowUpRight size={14} />}
            >
              Open 3D Studio
            </Button>
          </Link>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="vizora-seller-main">
        <Outlet />
      </div>
    </div>
  );
};

export default SellerLayout;
