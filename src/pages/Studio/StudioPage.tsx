import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Sparkles,
  Maximize2,
  Minimize2,
  Camera,
  Sidebar as SidebarIcon,
  Compass,
  Layers,
  Box,
} from 'lucide-react';
import { MOCK_PRODUCTS } from '../../data/mockData';
import {
  STUDIO_ENVIRONMENTS,
  type StudioEnvironmentDefinition,
} from '../../data/studioEnvironments';
import { Button } from '../../components/ui';
import { StudioCanvas, type StudioCanvasHandle } from './StudioCanvas';
import { StudioSidebar } from './StudioSidebar';
import { ProductSelectorModal } from './ProductSelectorModal';
import type { Product } from '../../types';
import './StudioPage.css';

export interface StudioPageProps {
  onAddToCart?: (product: Product) => void;
  onToast?: (message: string) => void;
}

const getEnvironmentForProduct = (product: Product): StudioEnvironmentDefinition => {
  const defaultEnvId = product.model3d?.defaultEnvironment;
  return (
    STUDIO_ENVIRONMENTS.find((env) => env.id === defaultEnvId) ||
    STUDIO_ENVIRONMENTS[0]
  );
};

export const StudioPage: React.FC<StudioPageProps> = ({ onAddToCart, onToast }) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const canvasRef = useRef<StudioCanvasHandle>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const productIdFromQuery = searchParams.get('product');
  const activeProduct = useMemo(() => {
    const queried = productIdFromQuery
      ? MOCK_PRODUCTS.find((p) => p.id === productIdFromQuery)
      : undefined;
    return (
      queried ||
      MOCK_PRODUCTS.find((p) => p.has3D && p.model3d?.modelUrl) ||
      MOCK_PRODUCTS[0]
    );
  }, [productIdFromQuery]);

  const [activeEnv, setActiveEnv] = useState<StudioEnvironmentDefinition>(() =>
    getEnvironmentForProduct(activeProduct)
  );
  const [lightIntensity, setLightIntensity] = useState<number>(1.0);
  const [scale, setScale] = useState<number>(1.0);
  const [rotationY, setRotationY] = useState<number>(0);
  const [positionX, setPositionX] = useState<number>(0);
  const [positionZ, setPositionZ] = useState<number>(0);
  const [showGrid, setShowGrid] = useState<boolean>(true);
  const [wireframe, setWireframe] = useState<boolean>(false);
  const [autoRotate, setAutoRotate] = useState<boolean>(false);
  const [activeCameraAngle, setActiveCameraAngle] = useState<
    'hero' | 'front' | 'top' | 'side' | null
  >('hero');
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth > 900 : true
  );
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [isSelectorOpen, setIsSelectorOpen] = useState<boolean>(false);

  // Keep fullscreen state in sync if the user exits via Esc
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);

  const handleResetTransform = () => {
    setScale(1.0);
    setRotationY(0);
    setPositionX(0);
    setPositionZ(0);
  };

  const handleSelectProduct = (product: Product) => {
    setSearchParams({ product: product.id });
    setActiveEnv(getEnvironmentForProduct(product));
    handleResetTransform();
    setActiveCameraAngle('hero');
    canvasRef.current?.resetControls();
  };

  const handleSetCameraAngle = (angle: 'hero' | 'front' | 'top' | 'side') => {
    setActiveCameraAngle(angle);
    canvasRef.current?.setCameraAngle(angle);
  };

  const handleResetCamera = () => {
    setActiveCameraAngle('hero');
    canvasRef.current?.resetControls();
  };

  const handleToggleFullscreen = () => {
    if (!isFullscreen) {
      if (containerRef.current?.requestFullscreen) {
        containerRef.current.requestFullscreen().catch(() => {
          setIsFullscreen(true);
        });
      } else {
        setIsFullscreen(true);
      }
    } else {
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      }
      setIsFullscreen(false);
    }
  };

  const handleCaptureSnapshot = () => {
    const dataUrl = canvasRef.current?.captureScreenshot();
    if (dataUrl) {
      const link = document.createElement('a');
      link.download = `vizora-studio-${activeProduct.slug}-${activeEnv.id}.png`;
      link.href = dataUrl;
      link.click();
      onToast?.(`Saved snapshot for "${activeProduct.title}"`);
    } else {
      onToast?.('Unable to capture snapshot right now');
    }
  };

  const hasValid3DModel = Boolean(activeProduct.has3D && activeProduct.model3d?.modelUrl);

  return (
    <div
      ref={containerRef}
      className={`vizora-studio-page ${isFullscreen ? 'vizora-studio-page--fullscreen' : ''
        }`}
    >
      {/* Central 3D Canvas Viewport */}
      <main className="vizora-studio-viewport" aria-label="3D Visualization Canvas">
        {/* Top Floating Action Bar */}
        <div className="vizora-studio-top-bar">
          <div className="vizora-studio-top-left">
            <div className="vizora-studio-badge">
              <Sparkles size={13} className="text-accent" />
              <span>Visualization Studio</span>
            </div>

            <button
              type="button"
              className="vizora-studio-action-pill"
              onClick={() => setIsSelectorOpen(true)}
              aria-label="Switch active product"
            >
              <Layers size={13} />
              <span>Model: {activeProduct.title}</span>
            </button>
          </div>

          <div className="vizora-studio-top-actions">
            {/* Snapshot Render button */}
            {hasValid3DModel && (
              <button
                type="button"
                className="vizora-studio-action-pill"
                onClick={handleCaptureSnapshot}
                title="Download High-Res Snapshot"
                aria-label="Download snapshot"
              >
                <Camera size={14} />
                <span>Snapshot</span>
              </button>
            )}

            {/* Fullscreen button */}
            <button
              type="button"
              className="vizora-studio-action-pill"
              onClick={handleToggleFullscreen}
              title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
              aria-label="Toggle fullscreen"
            >
              {isFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
            </button>

            {/* Toggle Controls Drawer button */}
            <button
              type="button"
              className="vizora-studio-action-pill"
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              title={isSidebarOpen ? 'Hide Controls' : 'Show Controls'}
              aria-label="Toggle sidebar controls"
            >
              <SidebarIcon size={14} />
              <span>{isSidebarOpen ? 'Hide Panel' : 'Controls'}</span>
            </button>
          </div>
        </div>

        {/* Real-time 3D Scene */}
        {hasValid3DModel && activeProduct.model3d?.modelUrl ? (
          <StudioCanvas
            ref={canvasRef}
            modelUrl={activeProduct.model3d.modelUrl}
            environment={activeEnv}
            lightIntensity={lightIntensity}
            scale={scale}
            rotationY={rotationY}
            positionX={positionX}
            positionZ={positionZ}
            showGrid={showGrid}
            wireframe={wireframe}
            autoRotate={autoRotate}
            onCameraInteraction={() => setActiveCameraAngle(null)}
          />
        ) : (
          <div className="vizora-studio-empty-state">
            <div className="vizora-studio-empty-card">
              <Box size={36} className="text-accent" />
              <h3 className="h4" style={{ margin: 0 }}>
                3D Model Not Ready for &ldquo;{activeProduct.title}&rdquo;
              </h3>
              <p className="text-sm text-muted" style={{ margin: 0 }}>
                {activeProduct.model3d?.errorMessage ||
                  'This catalog item does not have a reconstructed GLB asset yet. Choose a 3D-ready model to preview in the studio.'}
              </p>
              <Button
                variant="primary"
                size="md"
                leftIcon={<Layers size={15} />}
                onClick={() => setIsSelectorOpen(true)}
              >
                Select 3D Model
              </Button>
            </div>
          </div>
        )}

        {/* Bottom Floating Bar */}
        <div className="vizora-studio-bottom-bar">
          {/* Quick Environment Selector Chips */}
          <div
            className="vizora-studio-nav-chips"
            role="tablist"
            aria-label="Quick environment switcher"
          >
            {STUDIO_ENVIRONMENTS.map((env) => (
              <button
                key={env.id}
                type="button"
                role="tab"
                aria-selected={activeEnv.id === env.id}
                className={`vizora-studio-nav-chip ${activeEnv.id === env.id
                    ? 'vizora-studio-nav-chip--active'
                    : ''
                  }`}
                onClick={() => setActiveEnv(env)}
              >
                {env.name}
              </button>
            ))}
          </div>

          {/* Mouse Orbit Controls Hint */}
          <div className="vizora-studio-orbit-hint">
            <Compass size={13} />
            <span>Drag: Orbit &bull; Scroll: Zoom &bull; Right-Click: Pan</span>
          </div>
        </div>
      </main>

      {/* Right Customization Sidebar */}
      <StudioSidebar
        product={activeProduct}
        onSwitchProductClick={() => setIsSelectorOpen(true)}
        activeEnv={activeEnv}
        onSelectEnv={setActiveEnv}
        lightIntensity={lightIntensity}
        onChangeLightIntensity={setLightIntensity}
        scale={scale}
        onChangeScale={setScale}
        rotationY={rotationY}
        onChangeRotationY={setRotationY}
        positionX={positionX}
        onChangePositionX={setPositionX}
        positionZ={positionZ}
        onChangePositionZ={setPositionZ}
        onResetTransform={handleResetTransform}
        showGrid={showGrid}
        onToggleGrid={() => setShowGrid(!showGrid)}
        wireframe={wireframe}
        onToggleWireframe={() => setWireframe(!wireframe)}
        autoRotate={autoRotate}
        onToggleAutoRotate={() => setAutoRotate(!autoRotate)}
        activeCameraAngle={activeCameraAngle}
        onSetCameraAngle={handleSetCameraAngle}
        onResetCamera={handleResetCamera}
        onAddToCart={onAddToCart}
        isCollapsed={!isSidebarOpen}
      />

      {/* Model Selection Modal */}
      <ProductSelectorModal
        isOpen={isSelectorOpen}
        onClose={() => setIsSelectorOpen(false)}
        selectedProductId={activeProduct.id}
        onSelectProduct={handleSelectProduct}
      />
    </div>
  );
};

export default StudioPage;
