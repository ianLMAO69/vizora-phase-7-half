import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  Search,
  Edit3,
  Eye,
  EyeOff,
  CheckCircle2,
  Box,
  RotateCcw,
  RefreshCw,
  AlertCircle,
  X,
  PackageOpen,
  Trash2,
} from 'lucide-react';
import { MOCK_CATEGORIES } from '../../data/mockData';
import { Card, Button, Input, Badge } from '../../components/ui';
import { ModelViewer } from '../../components/viewer3d';
import type { Product } from '../../types';
import { useSeller } from './useSeller';
import {
  PublicationStatusBadge,
  Model3DStatusBadge,
} from './components/SellerStatusBadges';
import './SellerProductsPage.css';

export const SellerProductsPage: React.FC = () => {
  const {
    products,
    isLoading,
    loadError,
    refreshProducts,
    togglePublish,
    deleteProduct,
    retryReconstruction,
  } = useSeller();

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [pubFilter, setPubFilter] = useState<'all' | 'published' | 'draft'>('all');
  const [modelFilter, setModelFilter] = useState<'all' | 'ready' | 'processing' | 'failed' | 'none'>('all');
  const [previewProduct, setPreviewProduct] = useState<Product | null>(null);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      if (
        q &&
        !p.title.toLowerCase().includes(q) &&
        !p.description.toLowerCase().includes(q) &&
        !p.id.toLowerCase().includes(q)
      ) {
        return false;
      }

      if (categoryFilter !== 'all' && p.category !== categoryFilter) {
        return false;
      }

      if (pubFilter === 'published' && !p.isPublished) return false;
      if (pubFilter === 'draft' && p.isPublished) return false;

      const status = p.model3d?.status;
      if (modelFilter === 'ready' && !(p.has3D && p.model3d?.modelUrl)) return false;
      if (
        modelFilter === 'processing' &&
        !(
          status === 'validating' ||
          status === 'extracting_frames' ||
          status === 'reconstructing' ||
          status === 'optimizing'
        )
      ) {
        return false;
      }
      if (modelFilter === 'failed' && status !== 'failed') return false;
      if (modelFilter === 'none' && (p.has3D || status === 'failed')) return false;

      return true;
    });
  }, [products, searchQuery, categoryFilter, pubFilter, modelFilter]);

  const resetAllFilters = () => {
    setSearchQuery('');
    setCategoryFilter('all');
    setPubFilter('all');
    setModelFilter('all');
  };

  return (
    <div>
      <header className="vizora-seller-page-header">
        <div>
          <h1 className="vizora-seller-page-title">Product Management</h1>
          <p className="vizora-seller-page-subtitle">
            Edit catalog items, inspect 3D mesh readiness, and control storefront publication.
          </p>
        </div>

        <div className="flex items-center gap-2" style={{ flexWrap: 'wrap' }}>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => refreshProducts(false)}
            leftIcon={<RefreshCw size={14} />}
          >
            Refresh
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => refreshProducts(true)}
            title="Test error state handling"
          >
            Test Error State
          </Button>
          <Link to="/seller/products/new">
            <Button variant="primary" size="md" leftIcon={<Plus size={16} />}>
              Add Product
            </Button>
          </Link>
        </div>
      </header>

      {/* Filter Bar */}
      <Card variant="default" padding="md" style={{ marginBottom: 'var(--space-5)' }}>
        <div className="vizora-seller-pm-filters">
          <div className="vizora-seller-pm-search">
            <Input
              placeholder="Search by product title, ID, or description..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              leftIcon={<Search size={15} />}
              aria-label="Search seller products"
            />
          </div>

          <select
            className="vizora-seller-select"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter by category"
          >
            <option value="all">All Categories</option>
            {MOCK_CATEGORIES.map((cat) => (
              <option key={cat.id} value={cat.slug}>
                {cat.name}
              </option>
            ))}
          </select>

          <select
            className="vizora-seller-select"
            value={pubFilter}
            onChange={(e) => setPubFilter(e.target.value as 'all' | 'published' | 'draft')}
            aria-label="Filter by publication status"
          >
            <option value="all">All Visibility</option>
            <option value="published">Published Only</option>
            <option value="draft">Drafts / Unpublished</option>
          </select>

          <select
            className="vizora-seller-select"
            value={modelFilter}
            onChange={(e) =>
              setModelFilter(
                e.target.value as 'all' | 'ready' | 'processing' | 'failed' | 'none'
              )
            }
            aria-label="Filter by 3D processing status"
          >
            <option value="all">All 3D States</option>
            <option value="ready">3D Ready</option>
            <option value="processing">Processing (Demo)</option>
            <option value="failed">Failed</option>
            <option value="none">2D Photos Only</option>
          </select>
        </div>
      </Card>

      {/* Loading State */}
      {isLoading && (
        <Card variant="default" padding="lg">
          <div className="vizora-seller-state-box" aria-live="polite">
            <RefreshCw size={28} className="text-accent vizora-button__spinner" />
            <h3 className="h4" style={{ margin: 0 }}>
              Loading Seller Listings...
            </h3>
            <p className="text-sm text-muted" style={{ margin: 0 }}>
              Synchronizing local product inventory and 3D status metadata.
            </p>
          </div>
        </Card>
      )}

      {/* Error State */}
      {!isLoading && loadError && (
        <Card variant="default" padding="lg">
          <div className="vizora-seller-state-box" role="alert">
            <AlertCircle size={32} style={{ color: 'var(--color-danger)' }} />
            <h3 className="h4" style={{ margin: 0 }}>
              Unable to Load Catalog
            </h3>
            <p className="text-sm text-muted" style={{ margin: 0, maxWidth: '460px' }}>
              {loadError}
            </p>
            <Button
              variant="primary"
              size="sm"
              leftIcon={<RotateCcw size={14} />}
              onClick={() => refreshProducts(false)}
            >
              Retry
            </Button>
          </div>
        </Card>
      )}

      {/* Empty State */}
      {!isLoading && !loadError && filteredProducts.length === 0 && (
        <Card variant="default" padding="lg">
          <div className="vizora-seller-state-box">
            <PackageOpen size={36} className="text-muted" />
            <h3 className="h4" style={{ margin: 0 }}>
              No products match your filters
            </h3>
            <p className="text-sm text-muted" style={{ margin: 0 }}>
              Clear active filters or create a new listing with product photos and 360° video.
            </p>
            <div className="flex gap-2" style={{ marginTop: '8px' }}>
              <Button variant="outline" size="sm" onClick={resetAllFilters}>
                Clear Filters
              </Button>
              <Link to="/seller/products/new">
                <Button variant="primary" size="sm" leftIcon={<Plus size={14} />}>
                  Add Product
                </Button>
              </Link>
            </div>
          </div>
        </Card>
      )}

      {/* Product Cards Grid / List */}
      {!isLoading && !loadError && filteredProducts.length > 0 && (
        <div className="vizora-seller-pm-list">
          {filteredProducts.map((product) => (
            <Card key={product.id} variant="default" padding="md">
              <div className="vizora-seller-pm-item">
                <img
                  src={product.images[0]}
                  alt={product.title}
                  className="vizora-seller-pm-thumb"
                />

                <div className="vizora-seller-pm-body">
                  <div className="vizora-seller-pm-title-row">
                    <h2 className="vizora-seller-pm-title">{product.title}</h2>
                    <div className="flex items-center gap-2" style={{ flexWrap: 'wrap' }}>
                      <PublicationStatusBadge isPublished={product.isPublished} />
                      <Model3DStatusBadge product={product} />
                    </div>
                  </div>

                  <p className="vizora-seller-pm-desc">{product.description}</p>

                  <div className="vizora-seller-pm-meta">
                    <span>
                      <strong>${product.price.toLocaleString()}</strong> {product.currency}
                    </span>
                    <span>&bull;</span>
                    <span>
                      Stock:{' '}
                      <strong
                        style={{
                          color:
                            product.stockCount === 0
                              ? 'var(--color-danger)'
                              : 'var(--color-text-primary)',
                        }}
                      >
                        {product.stockCount}
                      </strong>
                    </span>
                    <span>&bull;</span>
                    <span>Category: {product.category}</span>
                    {product.model3d?.errorMessage && (
                      <>
                        <span>&bull;</span>
                        <span style={{ color: 'var(--color-danger)' }}>
                          {product.model3d.errorMessage}
                        </span>
                      </>
                    )}
                  </div>
                </div>

                <div className="vizora-seller-pm-actions">
                  {product.has3D && product.model3d?.modelUrl && (
                    <Button
                      variant="outline"
                      size="sm"
                      leftIcon={<Box size={14} className="text-accent" />}
                      onClick={() => setPreviewProduct(product)}
                    >
                      3D Preview
                    </Button>
                  )}

                  {product.model3d?.status === 'failed' && (
                    <Button
                      variant="outline"
                      size="sm"
                      leftIcon={<RotateCcw size={14} />}
                      onClick={() => retryReconstruction(product.id)}
                    >
                      Retry 3D
                    </Button>
                  )}

                  <Link to={`/products/${product.slug}`}>
                    <Button variant="ghost" size="sm" leftIcon={<Eye size={14} />}>
                      Storefront
                    </Button>
                  </Link>

                  <Link to={`/seller/products/${product.id}/edit`}>
                    <Button variant="outline" size="sm" leftIcon={<Edit3 size={14} />}>
                      Edit
                    </Button>
                  </Link>

                  <Button
                    variant={product.isPublished ? 'secondary' : 'primary'}
                    size="sm"
                    leftIcon={
                      product.isPublished ? <EyeOff size={14} /> : <CheckCircle2 size={14} />
                    }
                    onClick={() => togglePublish(product.id)}
                  >
                    {product.isPublished ? 'Unpublish' : 'Publish'}
                  </Button>

                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => deleteProduct(product.id)}
                    aria-label={`Remove ${product.title}`}
                    title="Remove from demo workspace"
                  >
                    <Trash2 size={14} />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* 3D Preview Modal using existing ModelViewer */}
      {previewProduct && previewProduct.model3d?.modelUrl && (
        <div
          className="vizora-seller-modal-overlay"
          onClick={() => setPreviewProduct(null)}
          role="dialog"
          aria-modal="true"
          aria-label={`3D preview for ${previewProduct.title}`}
        >
          <div
            className="vizora-seller-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="vizora-seller-modal__header">
              <div className="flex items-center gap-2">
                <Badge variant="3d" size="sm" icon={<Box size={11} />}>
                  Seller 3D Inspection
                </Badge>
                <h3 className="h4" style={{ margin: 0 }}>
                  {previewProduct.title}
                </h3>
              </div>
              <button
                type="button"
                className="vizora-seller-modal__close"
                onClick={() => setPreviewProduct(null)}
                aria-label="Close 3D preview"
              >
                <X size={18} />
              </button>
            </div>

            <div className="vizora-seller-modal__viewer">
              <ModelViewer
                modelUrl={previewProduct.model3d.modelUrl}
                title={previewProduct.title}
                polygonCount={previewProduct.model3d.polygonCount}
                format={previewProduct.model3d.format}
              />
            </div>

            <div className="vizora-seller-modal__footer">
              <span className="text-xs text-muted">
                Inspect mesh integrity before keeping the listing published.
              </span>
              <div className="flex gap-2">
                <Link to={`/studio?product=${previewProduct.id}`}>
                  <Button variant="outline" size="sm">
                    Open in Studio
                  </Button>
                </Link>
                <Button variant="primary" size="sm" onClick={() => setPreviewProduct(null)}>
                  Done
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SellerProductsPage;
