import React from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Box,
  CheckCircle2,
  Clock,
  Loader2,
  Play,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { Badge, Button, Card } from '../../../components/ui';
import { ModelViewer } from '../../../components/viewer3d';
import { PROCESSING_STATUS_LABELS } from '../../../data/sellerMockData';
import type { Product, ReconstructionJob } from '../../../types';

export interface ReconstructionStatusPanelProps {
  product: Product;
  job?: ReconstructionJob;
  onStartSimulation: () => void;
  onSimulateFailure: () => void;
  onRetry: () => void;
  onPublish: () => void;
}

export const ReconstructionStatusPanel: React.FC<ReconstructionStatusPanelProps> = ({
  product,
  job,
  onStartSimulation,
  onSimulateFailure,
  onRetry,
  onPublish,
}) => {
  const status = job?.status || product.model3d?.status || 'idle';
  const progress = job?.progressPercentage ?? (status === 'ready' ? 100 : 0);
  const validModelUrl = product.model3d?.modelUrl?.trim() || '';
  const isProcessing =
    status === 'validating' ||
    status === 'extracting_frames' ||
    status === 'reconstructing' ||
    status === 'optimizing';

  return (
    <Card variant="default" padding="lg" className="vizora-seller-pipeline-card">
      <div className="vizora-seller-pipeline-header">
        <div>
          <div className="flex items-center gap-2" style={{ marginBottom: '6px', flexWrap: 'wrap' }}>
            <Badge variant="warning" size="sm">
              Simulated Frontend Demo — No Backend Connected
            </Badge>
            {product.isPublished ? (
              <Badge variant="success" size="sm" icon={<CheckCircle2 size={11} />}>
                Published Listing
              </Badge>
            ) : (
              <Badge variant="default" size="sm">
                Draft Listing
              </Badge>
            )}
          </div>
          <h2 className="h4" style={{ margin: 0 }}>
            3D Processing &amp; Model Preview
          </h2>
          <p className="text-xs text-muted" style={{ margin: '4px 0 0' }}>
            Product photos are immediately usable for listing publication. Real video-to-3D
            reconstruction will connect in Phase 8.
          </p>
        </div>

        <div className="flex items-center gap-2" style={{ flexWrap: 'wrap' }}>
          {!product.isPublished && (
            <Button
              type="button"
              variant="primary"
              size="sm"
              leftIcon={<CheckCircle2 size={14} />}
              onClick={onPublish}
            >
              Publish Listing
            </Button>
          )}
          <Link to={`/products/${product.slug}`}>
            <Button type="button" variant="outline" size="sm">
              View Storefront Page
            </Button>
          </Link>
        </div>
      </div>

      {/* Progress & Stage Indicator */}
      <div className="vizora-seller-pipeline-status">
        <div className="flex items-center justify-between" style={{ gap: '12px', flexWrap: 'wrap' }}>
          <div className="flex items-center gap-2">
            {isProcessing ? (
              <Loader2 size={16} className="text-accent vizora-button__spinner" />
            ) : status === 'failed' ? (
              <AlertTriangle size={16} style={{ color: 'var(--color-danger)' }} />
            ) : status === 'ready' && validModelUrl ? (
              <CheckCircle2 size={16} style={{ color: 'var(--color-success)' }} />
            ) : (
              <Clock size={16} className="text-muted" />
            )}
            <strong style={{ fontSize: 'var(--font-size-sm)' }}>
              {PROCESSING_STATUS_LABELS[status]}
            </strong>
          </div>
          <span className="text-xs text-muted">{progress}%</span>
        </div>

        <div className="vizora-seller-progress-track" aria-hidden="true">
          <div
            className={`vizora-seller-progress-fill ${
              status === 'failed' ? 'vizora-seller-progress-fill--failed' : ''
            }`}
            style={{ width: `${progress}%` }}
          />
        </div>

        <p className="text-xs text-muted" style={{ margin: 0 }}>
          {job?.currentStepMessage ||
            product.model3d?.errorMessage ||
            (product.videoUrl
              ? 'Video attached. Run the simulated pipeline demo to preview frontend processing states.'
              : 'No video attached. Attach a valid .glb/.gltf URL to preview a 3D model, or run the demo flow with a video.')}
        </p>

        {/* Action Buttons for Demo & Failure/Retry */}
        <div className="flex items-center gap-2" style={{ flexWrap: 'wrap', marginTop: '4px' }}>
          {status === 'failed' ? (
            <Button
              type="button"
              variant="primary"
              size="sm"
              leftIcon={<RotateCcw size={14} />}
              onClick={onRetry}
            >
              Retry Processing
            </Button>
          ) : (
            <Button
              type="button"
              variant="outline"
              size="sm"
              leftIcon={<Play size={14} />}
              onClick={onStartSimulation}
              disabled={isProcessing || (!product.videoUrl && !validModelUrl)}
            >
              {isProcessing ? 'Simulating...' : 'Run Simulated 3D Demo'}
            </Button>
          )}

          {status !== 'failed' && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              leftIcon={<AlertTriangle size={14} />}
              onClick={onSimulateFailure}
            >
              Simulate Failure
            </Button>
          )}
        </div>
      </div>

      {/* 3D Preview only when a valid modelUrl actually exists */}
      {validModelUrl ? (
        <div className="vizora-seller-pipeline-preview">
          <div className="flex items-center justify-between" style={{ marginBottom: '10px' }}>
            <div className="flex items-center gap-2">
              <Box size={16} className="text-accent" />
              <strong style={{ fontSize: 'var(--font-size-sm)' }}>
                3D Model Preview ({validModelUrl})
              </strong>
            </div>
            <Link to={`/studio?product=${product.id}`}>
              <Button
                type="button"
                variant="outline"
                size="sm"
                leftIcon={<Sparkles size={13} className="text-accent" />}
              >
                Inspect in Studio
              </Button>
            </Link>
          </div>
          <div style={{ height: '380px' }}>
            <ModelViewer
              modelUrl={validModelUrl}
              title={product.title}
              polygonCount={product.model3d?.polygonCount}
              format={product.model3d?.format || 'glb'}
            />
          </div>
        </div>
      ) : (
        <div className="vizora-seller-no-mesh-note">
          <Box size={20} className="text-muted" />
          <div>
            <strong style={{ fontSize: 'var(--font-size-xs)', display: 'block' }}>
              No 3D mesh file attached yet
            </strong>
            <span className="text-xs text-muted">
              No reconstruction backend is connected in Phase 6, so uploading a video does not
              generate a real <code>.glb</code> file. Select a sample mesh in &ldquo;Optional 3D
              Model Reference&rdquo; above if you want to preview the interactive 3D viewer.
            </span>
          </div>
        </div>
      )}
    </Card>
  );
};

export default ReconstructionStatusPanel;
