import React from 'react';
import { Box, CheckCircle2, Clock, AlertTriangle, EyeOff, Loader2 } from 'lucide-react';
import { Badge } from '../../../components/ui';
import type { Product, ProcessingStatus } from '../../../types';
import { PROCESSING_STATUS_LABELS } from '../../../data/sellerMockData';

export const PublicationStatusBadge: React.FC<{ isPublished: boolean }> = ({
  isPublished,
}) =>
  isPublished ? (
    <Badge variant="success" size="sm" icon={<CheckCircle2 size={11} />}>
      Published
    </Badge>
  ) : (
    <Badge variant="default" size="sm" icon={<EyeOff size={11} />}>
      Draft
    </Badge>
  );

export const Model3DStatusBadge: React.FC<{ product: Product }> = ({ product }) => {
  const status: ProcessingStatus | 'none' = product.model3d?.status || 'none';

  if (product.has3D && product.model3d?.modelUrl) {
    return (
      <Badge variant="3d" size="sm" icon={<Box size={11} />}>
        3D Ready
      </Badge>
    );
  }

  if (status === 'failed') {
    return (
      <Badge variant="danger" size="sm" icon={<AlertTriangle size={11} />}>
        Failed
      </Badge>
    );
  }

  if (
    status === 'validating' ||
    status === 'extracting_frames' ||
    status === 'reconstructing' ||
    status === 'optimizing'
  ) {
    return (
      <Badge
        variant="warning"
        size="sm"
        icon={<Loader2 size={11} className="vizora-button__spinner" />}
      >
        {PROCESSING_STATUS_LABELS[status]}
      </Badge>
    );
  }

  if (status === 'idle' && product.videoUrl) {
    return (
      <Badge variant="default" size="sm" icon={<Clock size={11} />}>
        Awaiting 3D Backend
      </Badge>
    );
  }

  return (
    <Badge variant="default" size="sm">
      2D Photos Only
    </Badge>
  );
};
