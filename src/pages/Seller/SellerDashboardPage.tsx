import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Package,
  CheckCircle2,
  Clock,
  ShoppingCart,
  Plus,
  Search,
  Edit3,
  Eye,
  EyeOff,
  Box,
  RotateCcw,
} from 'lucide-react';
import { Card, Button, Badge, Input } from '../../components/ui';
import { useSeller } from './useSeller';
import {
  PublicationStatusBadge,
  Model3DStatusBadge,
} from './components/SellerStatusBadges';
import './SellerDashboardPage.css';

type DashboardFilter = 'all' | 'published' | 'draft' | 'pending-3d';

export const SellerDashboardPage: React.FC = () => {
  const { products, orders, togglePublish, retryReconstruction } = useSeller();
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<DashboardFilter>('all');

  const stats = useMemo(() => {
    const total = products.length;
    const published = products.filter((p) => p.isPublished).length;
    const pending3D = products.filter(
      (p) =>
        p.model3d &&
        ['validating', 'extracting_frames', 'reconstructing', 'optimizing', 'failed'].includes(
          p.model3d.status
        )
    ).length;
    const mockOrdersCount = orders.length;

    return { total, published, pending3D, mockOrdersCount };
  }, [products, orders]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      const matchesQuery =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q);

      if (!matchesQuery) return false;

      if (filter === 'published') return p.isPublished;
      if (filter === 'draft') return !p.isPublished;
      if (filter === 'pending-3d') {
        return Boolean(
          p.model3d &&
            ['validating', 'extracting_frames', 'reconstructing', 'optimizing', 'failed'].includes(
              p.model3d.status
            )
        );
      }
      return true;
    });
  }, [products, searchQuery, filter]);

  return (
    <div className="vizora-seller-dashboard">
      <header className="vizora-seller-page-header">
        <div>
          <div className="flex items-center gap-2" style={{ marginBottom: '6px' }}>
            <Badge variant="accent" size="sm">
              Seller Workspace
            </Badge>
            <Badge variant="default" size="sm">
              Mock Demo Metrics
            </Badge>
          </div>
          <h1 className="vizora-seller-page-title">Seller Overview</h1>
          <p className="vizora-seller-page-subtitle">
            Manage catalog listings, monitor simulated 3D reconstruction jobs, and publish assets.
          </p>
        </div>

        <Link to="/seller/products/new">
          <Button variant="primary" size="md" leftIcon={<Plus size={16} />}>
            Add Product
          </Button>
        </Link>
      </header>

      {/* Overview Metric Cards */}
      <section className="vizora-seller-metrics-grid" aria-label="Seller overview statistics">
        <Card variant="default" padding="md">
          <div className="vizora-seller-metric">
            <div className="vizora-seller-metric__top">
              <span className="vizora-seller-metric__label">Total Products</span>
              <span className="vizora-seller-metric__icon">
                <Package size={16} />
              </span>
            </div>
            <strong className="vizora-seller-metric__value">{stats.total}</strong>
            <span className="vizora-seller-metric__hint">Catalog items in workspace (mock)</span>
          </div>
        </Card>

        <Card variant="default" padding="md">
          <div className="vizora-seller-metric">
            <div className="vizora-seller-metric__top">
              <span className="vizora-seller-metric__label">Published Listings</span>
              <span className="vizora-seller-metric__icon vizora-seller-metric__icon--success">
                <CheckCircle2 size={16} />
              </span>
            </div>
            <strong className="vizora-seller-metric__value">{stats.published}</strong>
            <span className="vizora-seller-metric__hint">
              {stats.total - stats.published} draft / unpublished
            </span>
          </div>
        </Card>

        <Card variant="default" padding="md">
          <div className="vizora-seller-metric">
            <div className="vizora-seller-metric__top">
              <span className="vizora-seller-metric__label">Pending / Failed 3D</span>
              <span className="vizora-seller-metric__icon vizora-seller-metric__icon--warning">
                <Clock size={16} />
              </span>
            </div>
            <strong className="vizora-seller-metric__value">{stats.pending3D}</strong>
            <span className="vizora-seller-metric__hint">Simulated reconstruction queue</span>
          </div>
        </Card>

        <Card variant="default" padding="md">
          <div className="vizora-seller-metric">
            <div className="vizora-seller-metric__top">
              <span className="vizora-seller-metric__label">Sample Orders (Mock)</span>
              <span className="vizora-seller-metric__icon">
                <ShoppingCart size={16} />
              </span>
            </div>
            <strong className="vizora-seller-metric__value">{stats.mockOrdersCount}</strong>
            <span className="vizora-seller-metric__hint">
              Demo placeholder &bull;{' '}
              <Link to="/seller/orders" className="text-accent">
                View orders
              </Link>
            </span>
          </div>
        </Card>
      </section>

      {/* Recent Products List & Filters */}
      <Card variant="default" padding="none" className="vizora-seller-table-card">
        <div className="vizora-seller-table-toolbar">
          <div className="vizora-seller-table-toolbar__title">
            <h2 className="h4" style={{ margin: 0 }}>
              Recent Products
            </h2>
            <Link to="/seller/products" className="text-xs text-accent">
              Manage all &rarr;
            </Link>
          </div>

          <div className="vizora-seller-table-controls">
            <div className="vizora-seller-search-box">
              <Input
                placeholder="Search products by name or category..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                leftIcon={<Search size={15} />}
                aria-label="Search recent products"
              />
            </div>

            <div className="vizora-seller-filter-pills" role="group" aria-label="Filter listings">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'published', label: 'Published' },
                  { id: 'draft', label: 'Drafts' },
                  { id: 'pending-3d', label: '3D Queue' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`vizora-seller-filter-pill ${
                    filter === item.id ? 'vizora-seller-filter-pill--active' : ''
                  }`}
                  onClick={() => setFilter(item.id)}
                  aria-pressed={filter === item.id}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="vizora-seller-empty">
            <Package size={32} className="text-muted" />
            <h3 className="h4" style={{ margin: 0 }}>
              No matching listings found
            </h3>
            <p className="text-sm text-muted" style={{ margin: 0 }}>
              Adjust your search or filter, or add a new product with 360° media.
            </p>
            <div className="flex gap-2" style={{ marginTop: '8px' }}>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSearchQuery('');
                  setFilter('all');
                }}
              >
                Reset Filters
              </Button>
              <Link to="/seller/products/new">
                <Button variant="primary" size="sm" leftIcon={<Plus size={14} />}>
                  Add Product
                </Button>
              </Link>
            </div>
          </div>
        ) : (
          <div className="vizora-seller-table-wrap">
            <table className="vizora-seller-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Listing Status</th>
                  <th>3D Model Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((product) => (
                  <tr key={product.id}>
                    <td>
                      <div className="vizora-seller-product-cell">
                        <img
                          src={product.images[0]}
                          alt={product.title}
                          className="vizora-seller-product-thumb"
                        />
                        <div className="vizora-seller-product-info">
                          <span className="vizora-seller-product-name">{product.title}</span>
                          <span className="vizora-seller-product-meta">
                            {product.category} &bull; {product.id}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="vizora-seller-price">
                        ${product.price.toLocaleString()} {product.currency}
                      </span>
                    </td>
                    <td>
                      <span
                        className={`vizora-seller-stock ${
                          product.stockCount === 0 ? 'vizora-seller-stock--out' : ''
                        }`}
                      >
                        {product.stockCount > 0 ? `${product.stockCount} units` : 'Out of stock'}
                      </span>
                    </td>
                    <td>
                      <PublicationStatusBadge isPublished={product.isPublished} />
                    </td>
                    <td>
                      <Model3DStatusBadge product={product} />
                    </td>
                    <td>
                      <div className="vizora-seller-row-actions">
                        {product.model3d?.status === 'failed' && (
                          <Button
                            variant="outline"
                            size="sm"
                            leftIcon={<RotateCcw size={13} />}
                            onClick={() => retryReconstruction(product.id)}
                          >
                            Retry 3D
                          </Button>
                        )}

                        {product.has3D && product.model3d?.modelUrl && (
                          <Link to={`/studio?product=${product.id}`} title="Open in 3D Studio">
                            <Button variant="ghost" size="sm" aria-label={`Inspect ${product.title} in 3D Studio`}>
                              <Box size={14} className="text-accent" />
                            </Button>
                          </Link>
                        )}

                        <Link to={`/products/${product.slug}`} title="Preview storefront page">
                          <Button variant="ghost" size="sm" aria-label={`Preview ${product.title}`}>
                            <Eye size={14} />
                          </Button>
                        </Link>

                        <Link to={`/seller/products/${product.id}/edit`} title="Edit listing">
                          <Button variant="ghost" size="sm" aria-label={`Edit ${product.title}`}>
                            <Edit3 size={14} />
                          </Button>
                        </Link>

                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => togglePublish(product.id)}
                          leftIcon={product.isPublished ? <EyeOff size={13} /> : <CheckCircle2 size={13} />}
                        >
                          {product.isPublished ? 'Unpublish' : 'Publish'}
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
};

export default SellerDashboardPage;
