import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Save,
  AlertCircle,
  Image as ImageIcon,
  Video,
  Box,
} from 'lucide-react';
import { MOCK_CATEGORIES } from '../../data/mockData';
import { Card, Button, Input, Badge } from '../../components/ui';
import { useSeller } from './useSeller';
import { MediaUploadSection } from './components/MediaUploadSection';
import { ReconstructionStatusPanel } from './components/ReconstructionStatusPanel';
import './SellerProductFormPage.css';

interface FormErrors {
  title?: string;
  description?: string;
  price?: string;
  category?: string;
  stockCount?: string;
  images?: string;
  modelUrl?: string;
}

const isValidModelReference = (value: string): boolean => {
  const trimmed = value.trim();
  if (!trimmed) return true;
  const cleanPath = trimmed.split('?')[0].toLowerCase();
  const validPrefix =
    trimmed.startsWith('/') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://');
  return validPrefix && (cleanPath.endsWith('.glb') || cleanPath.endsWith('.gltf'));
};

export const SellerProductFormPage: React.FC = () => {
  const { productId } = useParams<{ productId: string }>();
  const {
    products,
    jobsByProductId,
    addProduct,
    updateProduct,
    togglePublish,
    startSimulatedReconstruction,
    simulateReconstructionFailure,
    retryReconstruction,
  } = useSeller();

  const existingProduct = useMemo(
    () => (productId ? products.find((p) => p.id === productId) : undefined),
    [productId, products]
  );

  const isEditMode = Boolean(productId);

  const [title, setTitle] = useState(existingProduct?.title || '');
  const [description, setDescription] = useState(existingProduct?.description || '');
  const [priceInput, setPriceInput] = useState(
    existingProduct ? String(existingProduct.price) : ''
  );
  const [category, setCategory] = useState(
    existingProduct?.category || MOCK_CATEGORIES[0].slug
  );
  const [stockInput, setStockInput] = useState(
    existingProduct ? String(existingProduct.stockCount) : '10'
  );
  const [images, setImages] = useState<string[]>(existingProduct?.images || []);
  const [videoUrl, setVideoUrl] = useState<string>(existingProduct?.videoUrl || '');
  const [videoLabel, setVideoLabel] = useState<string | undefined>(
    existingProduct?.videoUrl ? 'Attached Product Video' : undefined
  );
  const [modelUrl, setModelUrl] = useState<string>(
    existingProduct?.model3d?.modelUrl || ''
  );

  const [errors, setErrors] = useState<FormErrors>({});
  const [savedProductId, setSavedProductId] = useState<string | null>(
    existingProduct?.id || null
  );

  if (isEditMode && !existingProduct) {
    return (
      <Card variant="default" padding="lg">
        <div className="vizora-seller-state-box">
          <AlertCircle size={32} style={{ color: 'var(--color-danger)' }} />
          <h2 className="h4" style={{ margin: 0 }}>
            Product Listing Not Found
          </h2>
          <p className="text-sm text-muted" style={{ margin: 0 }}>
            The listing &ldquo;{productId}&rdquo; could not be found in the current demo workspace.
          </p>
          <Link to="/seller/products">
            <Button variant="primary" size="sm" leftIcon={<ArrowLeft size={14} />}>
              Back to Products
            </Button>
          </Link>
        </div>
      </Card>
    );
  }

  const validate = (): FormErrors => {
    const nextErrors: FormErrors = {};

    if (title.trim().length < 3) {
      nextErrors.title = 'Product name must be at least 3 characters.';
    }
    if (description.trim().length < 15) {
      nextErrors.description = 'Description must be at least 15 characters.';
    }

    const parsedPrice = Number(priceInput);
    if (priceInput.trim() === '' || Number.isNaN(parsedPrice) || parsedPrice < 0) {
      nextErrors.price = 'Enter a valid non-negative price.';
    }

    if (!category) {
      nextErrors.category = 'Select a product category.';
    }

    const parsedStock = Number(stockInput);
    if (
      stockInput.trim() === '' ||
      !Number.isInteger(parsedStock) ||
      parsedStock < 0
    ) {
      nextErrors.stockCount = 'Enter a valid non-negative whole number for stock.';
    }

    if (images.length === 0) {
      nextErrors.images = 'Upload or add at least 1 product image.';
    }

    if (!isValidModelReference(modelUrl)) {
      nextErrors.modelUrl =
        'Model URL must start with /, http://, or https:// and end with .glb or .gltf.';
    }

    return nextErrors;
  };

  const handleSubmit = (publishImmediately: boolean) => {
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const payload = {
      title,
      description,
      price: Number(priceInput),
      category,
      stockCount: Number(stockInput),
      images,
      videoUrl: videoUrl || undefined,
      modelUrl: modelUrl.trim() || undefined,
      isPublished: publishImmediately,
    };

    const targetProduct = savedProductId
      ? updateProduct(savedProductId, payload)
      : addProduct(payload);

    if (targetProduct) {
      setSavedProductId(targetProduct.id);
      if (videoUrl) {
        startSimulatedReconstruction(targetProduct.id, videoUrl, modelUrl.trim() || undefined);
      }
    }
  };

  const activeSavedProduct = savedProductId
    ? products.find((p) => p.id === savedProductId)
    : undefined;

  const activeJob = activeSavedProduct ? jobsByProductId[activeSavedProduct.id] : undefined;

  return (
    <div className="vizora-seller-form-page">
      <header className="vizora-seller-page-header">
        <div>
          <Link to="/seller/products" className="vizora-seller-back-link">
            <ArrowLeft size={14} />
            <span>Back to Products</span>
          </Link>
          <h1 className="vizora-seller-page-title">
            {isEditMode ? `Edit "${existingProduct?.title}"` : 'Add Product & 3D Media'}
          </h1>
          <p className="vizora-seller-page-subtitle">
            Complete listing details, upload product photos and 360° video, and review before
            publishing.
          </p>
        </div>
      </header>

      <form
        className="vizora-seller-form-grid"
        onSubmit={(e) => {
          e.preventDefault();
          handleSubmit(true);
        }}
        noValidate
      >
        {/* Left Column: Core Info & Media Upload */}
        <div className="vizora-seller-form-main">
          <Card variant="default" padding="lg">
            <h2 className="h4" style={{ margin: '0 0 var(--space-4)' }}>
              1. Product Details
            </h2>

            <div className="vizora-seller-fields-stack">
              <Input
                label="Product Name *"
                placeholder="e.g. Oslo Sculpted Ash Dining Chair"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                error={errors.title}
              />

              <div className="vizora-input-wrapper">
                <label htmlFor="seller-product-description" className="vizora-input-label">
                  Description *
                </label>
                <textarea
                  id="seller-product-description"
                  rows={4}
                  className={`vizora-seller-textarea ${
                    errors.description ? 'vizora-seller-textarea--error' : ''
                  }`}
                  placeholder="Describe craftsmanship, dimensions, materials, and finish..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  aria-invalid={!!errors.description}
                />
                {errors.description && (
                  <p className="vizora-input-error">{errors.description}</p>
                )}
              </div>

              <div className="vizora-seller-row-3">
                <Input
                  label="Price (USD) *"
                  type="number"
                  min={0}
                  step="0.01"
                  placeholder="240"
                  value={priceInput}
                  onChange={(e) => setPriceInput(e.target.value)}
                  error={errors.price}
                />

                <Input
                  label="Stock Quantity *"
                  type="number"
                  min={0}
                  step={1}
                  placeholder="10"
                  value={stockInput}
                  onChange={(e) => setStockInput(e.target.value)}
                  error={errors.stockCount}
                />

                <div className="vizora-input-wrapper">
                  <label htmlFor="seller-product-category" className="vizora-input-label">
                    Category *
                  </label>
                  <select
                    id="seller-product-category"
                    className="vizora-seller-select"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    {MOCK_CATEGORIES.map((cat) => (
                      <option key={cat.id} value={cat.slug}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                  {errors.category && <p className="vizora-input-error">{errors.category}</p>}
                </div>
              </div>
            </div>
          </Card>

          <Card variant="default" padding="lg">
            <h2 className="h4" style={{ margin: '0 0 var(--space-4)' }}>
              2. Media Selection &amp; Previews
            </h2>

            <MediaUploadSection
              images={images}
              onChangeImages={setImages}
              imageError={errors.images}
              videoUrl={videoUrl}
              videoLabel={videoLabel}
              onChangeVideo={(url, label) => {
                setVideoUrl(url);
                setVideoLabel(label);
              }}
              modelUrl={modelUrl}
              onChangeModelUrl={setModelUrl}
              modelUrlError={errors.modelUrl}
            />
          </Card>
        </div>

        {/* Right Column: Media Review & Submit Actions */}
        <aside className="vizora-seller-form-side">
          <Card variant="default" padding="lg" className="vizora-seller-review-card">
            <h2 className="h4" style={{ margin: '0 0 var(--space-3)' }}>
              3. Review &amp; Submit
            </h2>

            <div className="vizora-seller-review-list">
              <div className="vizora-seller-review-row">
                <span className="flex items-center gap-2 text-xs text-muted">
                  <ImageIcon size={14} />
                  <span>Product Photos</span>
                </span>
                <Badge variant={images.length > 0 ? 'success' : 'warning'} size="sm">
                  {images.length} selected
                </Badge>
              </div>

              <div className="vizora-seller-review-row">
                <span className="flex items-center gap-2 text-xs text-muted">
                  <Video size={14} />
                  <span>360° Video</span>
                </span>
                <Badge variant={videoUrl ? 'accent' : 'default'} size="sm">
                  {videoUrl ? 'Attached' : 'Optional'}
                </Badge>
              </div>

              <div className="vizora-seller-review-row">
                <span className="flex items-center gap-2 text-xs text-muted">
                  <Box size={14} />
                  <span>3D Model URL</span>
                </span>
                <Badge variant={modelUrl.trim() ? '3d' : 'default'} size="sm">
                  {modelUrl.trim() ? 'Provided' : 'None'}
                </Badge>
              </div>
            </div>

            <p className="text-xs text-muted" style={{ margin: 'var(--space-4) 0' }}>
              Listings remain publishable with photos while 3D processing runs. Submitting with a
              video triggers the simulated frontend 3D status demo below.
            </p>

            <div className="vizora-seller-submit-actions">
              <Button
                type="submit"
                variant="primary"
                size="lg"
                style={{ width: '100%' }}
                leftIcon={<CheckCircle2 size={16} />}
              >
                {savedProductId ? 'Update & Publish Listing' : 'Save & Publish Listing'}
              </Button>

              <Button
                type="button"
                variant="outline"
                size="md"
                style={{ width: '100%' }}
                leftIcon={<Save size={15} />}
                onClick={() => handleSubmit(false)}
              >
                Save as Draft (Pending 3D)
              </Button>
            </div>
          </Card>
        </aside>
      </form>

      {/* Post-submission / Live 3D Processing UI & Preview */}
      {activeSavedProduct && (
        <div style={{ marginTop: 'var(--space-6)' }}>
          <ReconstructionStatusPanel
            product={activeSavedProduct}
            job={activeJob}
            onStartSimulation={() =>
              startSimulatedReconstruction(
                activeSavedProduct.id,
                activeSavedProduct.videoUrl || videoUrl || 'demo-capture.mp4',
                activeSavedProduct.model3d?.modelUrl || modelUrl.trim() || undefined
              )
            }
            onSimulateFailure={() => simulateReconstructionFailure(activeSavedProduct.id)}
            onRetry={() => retryReconstruction(activeSavedProduct.id)}
            onPublish={() => {
              if (!activeSavedProduct.isPublished) {
                togglePublish(activeSavedProduct.id);
              }
            }}
          />
        </div>
      )}
    </div>
  );
};

export default SellerProductFormPage;
