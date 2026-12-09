import React, { useState, useCallback, useRef, useEffect } from 'react';
import type { Product, Order, ReconstructionJob, ProcessingStatus } from '../../types';
import {
  INITIAL_SELLER_PRODUCTS,
  MOCK_SELLER_ORDERS,
  MOCK_SELLER_PROFILE,
} from '../../data/sellerMockData';
import { SellerContext, type SellerProductInput } from './useSeller';

const slugify = (title: string): string =>
  title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || `product-${Date.now()}`;

const PIPELINE_STEPS: Array<{
  status: ProcessingStatus;
  progress: number;
  message: string;
}> = [
  {
    status: 'validating',
    progress: 18,
    message: '[Simulated Demo] Checking video resolution, frame rate, and lighting consistency...',
  },
  {
    status: 'extracting_frames',
    progress: 45,
    message: '[Simulated Demo] Sampling 360-degree keyframes for multi-view alignment...',
  },
  {
    status: 'reconstructing',
    progress: 74,
    message: '[Simulated Demo] Simulating dense point-cloud and surface mesh steps...',
  },
  {
    status: 'optimizing',
    progress: 92,
    message: '[Simulated Demo] Simulating GLB compression and PBR material pass...',
  },
];

export const SellerProvider: React.FC<{
  children: React.ReactNode;
  onToast?: (msg: string) => void;
}> = ({ children, onToast }) => {
  const [products, setProducts] = useState<Product[]>(INITIAL_SELLER_PRODUCTS);
  const [orders] = useState<Order[]>(MOCK_SELLER_ORDERS);
  const [jobsByProductId, setJobsByProductId] = useState<Record<string, ReconstructionJob>>({});
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const timersRef = useRef<Record<string, number[]>>({});

  const clearProductTimers = useCallback((productId: string) => {
    const existing = timersRef.current[productId];
    if (existing) {
      existing.forEach((t) => window.clearTimeout(t));
      delete timersRef.current[productId];
    }
  }, []);

  useEffect(() => {
    const timersMap = timersRef.current;
    return () => {
      Object.values(timersMap).forEach((list) => {
        list.forEach((t) => window.clearTimeout(t));
      });
    };
  }, []);

  const refreshProducts = useCallback((simulateFailure = false) => {
    setIsLoading(true);
    setLoadError(null);
    window.setTimeout(() => {
      if (simulateFailure) {
        setLoadError('Simulated connection error while refreshing seller catalog. Please retry.');
      }
      setIsLoading(false);
    }, 450);
  }, []);

  const addProduct = useCallback(
    (input: SellerProductInput): Product => {
      const id = `prod-${Date.now().toString().slice(-5)}`;
      const now = new Date().toISOString();
      const trimmedModelUrl = input.modelUrl?.trim() || '';
      const hasValidModel = Boolean(trimmedModelUrl);

      const newProduct: Product = {
        id,
        title: input.title.trim(),
        slug: `${slugify(input.title)}-${id.slice(-4)}`,
        description: input.description.trim(),
        category: input.category,
        price: input.price,
        currency: 'USD',
        images: input.images,
        videoUrl: input.videoUrl,
        has3D: hasValidModel,
        model3d:
          hasValidModel || input.videoUrl
            ? {
                id: `model-${id}`,
                productId: id,
                modelUrl: trimmedModelUrl,
                format: trimmedModelUrl.toLowerCase().endsWith('.gltf') ? 'gltf' : 'glb',
                status: hasValidModel ? 'ready' : 'validating',
                defaultEnvironment: 'studio-clean',
                processedAt: hasValidModel ? now : undefined,
              }
            : undefined,
        inStock: input.stockCount > 0,
        stockCount: input.stockCount,
        rating: 5.0,
        reviewCount: 0,
        sellerId: MOCK_SELLER_PROFILE.id,
        sellerName: MOCK_SELLER_PROFILE.storeName.replace(' (Demo Workspace)', ''),
        tags: hasValidModel ? ['3d-ready'] : ['new-listing'],
        isPublished: input.isPublished,
        featured: false,
        createdAt: now,
        updatedAt: now,
      };

      setProducts((prev) => [newProduct, ...prev]);
      onToast?.(`Created listing "${newProduct.title}"`);
      return newProduct;
    },
    [onToast]
  );

  const updateProduct = useCallback(
    (productId: string, input: SellerProductInput): Product | null => {
      let updated: Product | null = null;
      const now = new Date().toISOString();
      const trimmedModelUrl = input.modelUrl?.trim() || '';
      const hasValidModel = Boolean(trimmedModelUrl);

      setProducts((prev) =>
        prev.map((p) => {
          if (p.id !== productId) return p;
          updated = {
            ...p,
            title: input.title.trim(),
            description: input.description.trim(),
            price: input.price,
            category: input.category,
            stockCount: input.stockCount,
            inStock: input.stockCount > 0,
            images: input.images,
            videoUrl: input.videoUrl,
            has3D: hasValidModel,
            model3d:
              hasValidModel || input.videoUrl || p.model3d
                ? {
                    id: p.model3d?.id || `model-${p.id}`,
                    productId: p.id,
                    modelUrl: trimmedModelUrl,
                    format: trimmedModelUrl.toLowerCase().endsWith('.gltf') ? 'gltf' : 'glb',
                    status: hasValidModel
                      ? 'ready'
                      : input.videoUrl
                      ? p.model3d?.status || 'idle'
                      : 'idle',
                    dimensions: p.model3d?.dimensions,
                    polygonCount: p.model3d?.polygonCount,
                    defaultEnvironment: p.model3d?.defaultEnvironment || 'studio-clean',
                    processedAt: hasValidModel ? now : p.model3d?.processedAt,
                    errorMessage: undefined,
                  }
                : undefined,
            isPublished: input.isPublished,
            updatedAt: now,
          };
          return updated;
        })
      );
      onToast?.(`Updated "${input.title.trim()}"`);
      return updated;
    },
    [onToast]
  );

  const togglePublish = useCallback(
    (productId: string) => {
      setProducts((prev) =>
        prev.map((p) => {
          if (p.id !== productId) return p;
          const nextPublished = !p.isPublished;
          onToast?.(
            nextPublished
              ? `Published "${p.title}" to storefront catalog`
              : `Unpublished "${p.title}" (moved to draft)`
          );
          return {
            ...p,
            isPublished: nextPublished,
            updatedAt: new Date().toISOString(),
          };
        })
      );
    },
    [onToast]
  );

  const deleteProduct = useCallback(
    (productId: string) => {
      clearProductTimers(productId);
      setProducts((prev) => prev.filter((p) => p.id !== productId));
      setJobsByProductId((prev) => {
        const next = { ...prev };
        delete next[productId];
        return next;
      });
      onToast?.('Removed seller listing from demo workspace');
    },
    [clearProductTimers, onToast]
  );

  const startSimulatedReconstruction = useCallback(
    (productId: string, videoUrl: string, attachedModelUrl?: string) => {
      clearProductTimers(productId);

      const jobId = `job-demo-${Date.now().toString().slice(-5)}`;
      const startedAt = new Date().toISOString();
      const validModelUrl = attachedModelUrl?.trim() || '';

      const initialJob: ReconstructionJob = {
        jobId,
        productId,
        videoUrl,
        status: 'validating',
        progressPercentage: 10,
        currentStepMessage:
          '[Simulated Demo] Queued video for asynchronous 3D pipeline demonstration...',
        startedAt,
      };

      setJobsByProductId((prev) => ({ ...prev, [productId]: initialJob }));
      setProducts((prev) =>
        prev.map((p) =>
          p.id === productId
            ? {
                ...p,
                videoUrl,
                has3D: Boolean(validModelUrl),
                model3d: {
                  id: p.model3d?.id || `model-${productId}`,
                  productId,
                  modelUrl: validModelUrl,
                  format: validModelUrl.toLowerCase().endsWith('.gltf') ? 'gltf' : 'glb',
                  status: 'validating',
                  errorMessage: undefined,
                },
              }
            : p
        )
      );

      const scheduledTimers: number[] = [];

      PIPELINE_STEPS.forEach((step, idx) => {
        const timer = window.setTimeout(() => {
          setJobsByProductId((prev) => {
            const existing = prev[productId];
            if (!existing || existing.jobId !== jobId) return prev;
            return {
              ...prev,
              [productId]: {
                ...existing,
                status: step.status,
                progressPercentage: step.progress,
                currentStepMessage: step.message,
              },
            };
          });
          setProducts((prev) =>
            prev.map((p) =>
              p.id === productId && p.model3d
                ? {
                    ...p,
                    model3d: {
                      ...p.model3d,
                      status: step.status,
                      errorMessage: undefined,
                    },
                  }
                : p
            )
          );
        }, (idx + 1) * 900);
        scheduledTimers.push(timer);
      });

      const finalTimer = window.setTimeout(() => {
        const completedAt = new Date().toISOString();
        const finalStatus: ProcessingStatus = validModelUrl ? 'ready' : 'idle';

        setJobsByProductId((prev) => {
          const existing = prev[productId];
          if (!existing || existing.jobId !== jobId) return prev;
          return {
            ...prev,
            [productId]: {
              ...existing,
              status: validModelUrl ? 'ready' : 'idle',
              progressPercentage: 100,
              completedAt,
              outputModelUrl: validModelUrl || undefined,
              currentStepMessage: validModelUrl
                ? 'Simulated pipeline complete — previewing provided 3D model URL.'
                : 'Simulated pipeline steps finished. No backend 3D reconstruction service is connected to generate a real .glb file.',
            },
          };
        });

        setProducts((prev) =>
          prev.map((p) =>
            p.id === productId
              ? {
                  ...p,
                  has3D: Boolean(validModelUrl),
                  model3d: {
                    id: p.model3d?.id || `model-${productId}`,
                    productId,
                    modelUrl: validModelUrl,
                    format: validModelUrl.toLowerCase().endsWith('.gltf') ? 'gltf' : 'glb',
                    status: finalStatus,
                    processedAt: validModelUrl ? completedAt : undefined,
                  },
                }
              : p
          )
        );
      }, (PIPELINE_STEPS.length + 1) * 900);

      scheduledTimers.push(finalTimer);
      timersRef.current[productId] = scheduledTimers;
    },
    [clearProductTimers]
  );

  const simulateReconstructionFailure = useCallback(
    (productId: string, reason?: string) => {
      clearProductTimers(productId);
      const errorMessage =
        reason ||
        'Simulated pipeline failure: insufficient 360° frame overlap detected in demo footage.';

      setJobsByProductId((prev) => {
        const current = prev[productId];
        return {
          ...prev,
          [productId]: {
            jobId: current?.jobId || `job-demo-${Date.now().toString().slice(-5)}`,
            productId,
            videoUrl: current?.videoUrl || '',
            status: 'failed',
            progressPercentage: current?.progressPercentage || 45,
            currentStepMessage: errorMessage,
            startedAt: current?.startedAt || new Date().toISOString(),
            errorMessage,
          },
        };
      });

      setProducts((prev) =>
        prev.map((p) =>
          p.id === productId
            ? {
                ...p,
                has3D: false,
                model3d: {
                  id: p.model3d?.id || `model-${productId}`,
                  productId,
                  modelUrl: p.model3d?.modelUrl || '',
                  format: p.model3d?.format || 'glb',
                  status: 'failed',
                  errorMessage,
                },
              }
            : p
        )
      );
      onToast?.('Simulated 3D processing failure triggered');
    },
    [clearProductTimers, onToast]
  );

  const retryReconstruction = useCallback(
    (productId: string) => {
      const target = products.find((p) => p.id === productId);
      const existingJob = jobsByProductId[productId];
      const videoUrl = target?.videoUrl || existingJob?.videoUrl || 'demo-retry-video.mp4';
      const modelUrl = target?.model3d?.modelUrl || existingJob?.outputModelUrl;
      startSimulatedReconstruction(productId, videoUrl, modelUrl);
      onToast?.('Retrying simulated 3D pipeline...');
    },
    [products, jobsByProductId, startSimulatedReconstruction, onToast]
  );

  const clearJobForProduct = useCallback(
    (productId: string) => {
      clearProductTimers(productId);
      setJobsByProductId((prev) => {
        const next = { ...prev };
        delete next[productId];
        return next;
      });
    },
    [clearProductTimers]
  );

  return (
    <SellerContext.Provider
      value={{
        sellerProfile: MOCK_SELLER_PROFILE,
        products,
        orders,
        jobsByProductId,
        isLoading,
        loadError,
        refreshProducts,
        addProduct,
        updateProduct,
        togglePublish,
        deleteProduct,
        startSimulatedReconstruction,
        simulateReconstructionFailure,
        retryReconstruction,
        clearJobForProduct,
      }}
    >
      {children}
    </SellerContext.Provider>
  );
};
