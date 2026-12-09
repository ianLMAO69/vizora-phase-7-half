import React, { useRef, useState, useEffect } from 'react';
import {
  ImagePlus,
  Video,
  X,
  CheckCircle2,
  AlertCircle,
  Camera,
  Square,
  Box,
} from 'lucide-react';
import { Button, Badge, Input } from '../../../components/ui';
import { SAMPLE_3D_MODEL_OPTIONS } from '../../../data/sellerMockData';

const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const ACCEPTED_VIDEO_TYPES = ['video/mp4', 'video/quicktime', 'video/webm'];
const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
const MAX_VIDEO_BYTES = 100 * 1024 * 1024; // 100 MB
const MAX_IMAGES = 6;

export interface MediaUploadSectionProps {
  images: string[];
  onChangeImages: (images: string[]) => void;
  imageError?: string;
  videoUrl: string;
  videoLabel?: string;
  onChangeVideo: (url: string, label?: string) => void;
  modelUrl: string;
  onChangeModelUrl: (url: string) => void;
  modelUrlError?: string;
}

export const MediaUploadSection: React.FC<MediaUploadSectionProps> = ({
  images,
  onChangeImages,
  imageError,
  videoUrl,
  videoLabel,
  onChangeVideo,
  modelUrl,
  onChangeModelUrl,
  modelUrlError,
}) => {
  const imageInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const liveVideoRef = useRef<HTMLVideoElement>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const [mediaNotice, setMediaNotice] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [imageUrlInput, setImageUrlInput] = useState('');

  const supportsRecording =
    typeof navigator !== 'undefined' &&
    Boolean(navigator.mediaDevices?.getUserMedia) &&
    typeof MediaRecorder !== 'undefined';

  // Clean up camera stream if component unmounts while recording
  useEffect(() => {
    return () => {
      if (recorderRef.current && recorderRef.current.state !== 'inactive') {
        recorderRef.current.stop();
      }
      streamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  const handleImageFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setMediaNotice(null);
    const nextImages = [...images];
    const errors: string[] = [];

    for (const file of files) {
      if (nextImages.length >= MAX_IMAGES) {
        errors.push(`Maximum of ${MAX_IMAGES} product images allowed.`);
        break;
      }
      if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
        errors.push(`"${file.name}" skipped (use JPG, PNG, or WebP).`);
        continue;
      }
      if (file.size > MAX_IMAGE_BYTES) {
        errors.push(`"${file.name}" exceeds the 5 MB image limit.`);
        continue;
      }
      const objectUrl = URL.createObjectURL(file);
      nextImages.push(objectUrl);
    }

    if (errors.length > 0) {
      setMediaNotice(errors[0]);
    }
    onChangeImages(nextImages);
    e.target.value = '';
  };

  const handleAddImageUrl = () => {
    const trimmed = imageUrlInput.trim();
    if (!trimmed) return;
    if (images.length >= MAX_IMAGES) {
      setMediaNotice(`Maximum of ${MAX_IMAGES} product images allowed.`);
      return;
    }
    if (!trimmed.startsWith('http://') && !trimmed.startsWith('https://') && !trimmed.startsWith('/')) {
      setMediaNotice('Image URL must start with https://, http://, or /.');
      return;
    }
    setMediaNotice(null);
    onChangeImages([...images, trimmed]);
    setImageUrlInput('');
  };

  const handleRemoveImage = (index: number) => {
    const target = images[index];
    if (target?.startsWith('blob:')) {
      URL.revokeObjectURL(target);
    }
    onChangeImages(images.filter((_, i) => i !== index));
  };

  const handleVideoFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setMediaNotice(null);

    const ext = file.name.toLowerCase();
    const validExt = ext.endsWith('.mp4') || ext.endsWith('.mov') || ext.endsWith('.webm');
    if (!ACCEPTED_VIDEO_TYPES.includes(file.type) && !validExt) {
      setMediaNotice('Unsupported video format. Please select MP4, MOV, or WebM.');
      e.target.value = '';
      return;
    }
    if (file.size > MAX_VIDEO_BYTES) {
      setMediaNotice('Video exceeds the 100 MB frontend validation limit.');
      e.target.value = '';
      return;
    }

    if (videoUrl.startsWith('blob:')) {
      URL.revokeObjectURL(videoUrl);
    }
    const objectUrl = URL.createObjectURL(file);
    onChangeVideo(objectUrl, `${file.name} (${(file.size / (1024 * 1024)).toFixed(1)} MB)`);
    e.target.value = '';
  };

  const handleRemoveVideo = () => {
    if (videoUrl.startsWith('blob:')) {
      URL.revokeObjectURL(videoUrl);
    }
    onChangeVideo('', undefined);
  };

  const handleStartRecording = async () => {
    if (!supportsRecording) {
      setMediaNotice('Camera recording is not supported in this browser.');
      return;
    }
    setMediaNotice(null);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false,
      });
      streamRef.current = stream;
      chunksRef.current = [];

      if (liveVideoRef.current) {
        liveVideoRef.current.srcObject = stream;
        liveVideoRef.current.play().catch(() => {});
      }

      const recorder = new MediaRecorder(stream);
      recorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'video/webm' });
        if (videoUrl.startsWith('blob:')) {
          URL.revokeObjectURL(videoUrl);
        }
        const recordedUrl = URL.createObjectURL(blob);
        onChangeVideo(
          recordedUrl,
          `Recorded 360° Clip (${(blob.size / (1024 * 1024)).toFixed(1)} MB)`
        );
        stream.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
        setIsRecording(false);
      };

      recorder.start();
      setIsRecording(true);
    } catch {
      setMediaNotice(
        'Camera access was denied or unavailable. You can still upload an MP4, MOV, or WebM file.'
      );
      setIsRecording(false);
    }
  };

  const handleStopRecording = () => {
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    }
  };

  return (
    <div className="vizora-seller-media-stack">
      {mediaNotice && (
        <div className="vizora-seller-inline-alert" role="alert">
          <AlertCircle size={16} />
          <span>{mediaNotice}</span>
        </div>
      )}

      {/* 1. Product Photos */}
      <section className="vizora-seller-media-block">
        <div className="vizora-seller-media-header">
          <div>
            <h3 className="h4" style={{ margin: 0, fontSize: 'var(--font-size-base)' }}>
              Product Photos <span style={{ color: 'var(--color-danger)' }}>*</span>
            </h3>
            <p className="text-xs text-muted" style={{ margin: '2px 0 0' }}>
              JPG, PNG, or WebP &bull; Max 5 MB each &bull; Up to {MAX_IMAGES} images
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            leftIcon={<ImagePlus size={14} />}
            onClick={() => imageInputRef.current?.click()}
            disabled={images.length >= MAX_IMAGES}
          >
            Select Photos
          </Button>
          <input
            ref={imageInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            hidden
            onChange={handleImageFiles}
          />
        </div>

        <div className="vizora-seller-url-row">
          <Input
            placeholder="Or paste an image URL (https://...)"
            value={imageUrlInput}
            onChange={(e) => setImageUrlInput(e.target.value)}
            aria-label="Product image URL"
          />
          <Button type="button" variant="secondary" size="md" onClick={handleAddImageUrl}>
            Add URL
          </Button>
        </div>

        {imageError && (
          <p className="vizora-input-error" role="alert">
            {imageError}
          </p>
        )}

        {images.length > 0 ? (
          <div className="vizora-seller-image-grid">
            {images.map((src, idx) => (
              <div key={`${src}-${idx}`} className="vizora-seller-image-tile">
                <img src={src} alt={`Product preview ${idx + 1}`} />
                {idx === 0 && (
                  <span className="vizora-seller-image-primary-tag">Primary</span>
                )}
                <button
                  type="button"
                  className="vizora-seller-media-remove"
                  onClick={() => handleRemoveImage(idx)}
                  aria-label={`Remove image ${idx + 1}`}
                >
                  <X size={13} />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="vizora-seller-drop-placeholder">
            <ImagePlus size={22} className="text-muted" />
            <span className="text-xs text-muted">
              No product photos selected yet. Listings stay active with photos while 3D processes.
            </span>
          </div>
        )}
      </section>

      {/* 2. Product Video & Capture Guide */}
      <section className="vizora-seller-media-block">
        <div className="vizora-seller-media-header">
          <div>
            <h3 className="h4" style={{ margin: 0, fontSize: 'var(--font-size-base)' }}>
              360° Product Video (for 3D Pipeline UI)
            </h3>
            <p className="text-xs text-muted" style={{ margin: '2px 0 0' }}>
              MP4, MOV, or WebM &bull; Max 100 MB &bull; Optional
            </p>
          </div>

          <div className="flex items-center gap-2" style={{ flexWrap: 'wrap' }}>
            <Button
              type="button"
              variant="outline"
              size="sm"
              leftIcon={<Video size={14} />}
              onClick={() => videoInputRef.current?.click()}
              disabled={isRecording}
            >
              Select Video
            </Button>

            {supportsRecording && !isRecording && (
              <Button
                type="button"
                variant="secondary"
                size="sm"
                leftIcon={<Camera size={14} />}
                onClick={handleStartRecording}
              >
                Record Video
              </Button>
            )}

            {isRecording && (
              <Button
                type="button"
                variant="danger"
                size="sm"
                leftIcon={<Square size={13} />}
                onClick={handleStopRecording}
              >
                Stop Recording
              </Button>
            )}
          </div>

          <input
            ref={videoInputRef}
            type="file"
            accept="video/mp4,video/quicktime,video/webm,.mp4,.mov,.webm"
            hidden
            onChange={handleVideoFile}
          />
        </div>

        {/* Capture Instructions */}
        <div className="vizora-seller-capture-guide">
          <div className="flex items-center gap-2" style={{ marginBottom: '6px' }}>
            <Badge variant="accent" size="sm">
              Capture Guide
            </Badge>
            <span className="text-xs" style={{ fontWeight: 600 }}>
              Recommended 360° filming checklist
            </span>
          </div>
          <ul className="vizora-seller-capture-list">
            <li>
              <CheckCircle2 size={13} className="text-accent" />
              <span>Orbit slowly 360° around the object for 15–30 seconds.</span>
            </li>
            <li>
              <CheckCircle2 size={13} className="text-accent" />
              <span>Use even, diffused lighting and avoid strong specular glare.</span>
            </li>
            <li>
              <CheckCircle2 size={13} className="text-accent" />
              <span>Keep the entire product centered on a clean, uncluttered surface.</span>
            </li>
          </ul>
        </div>

        {isRecording && (
          <div className="vizora-seller-video-box">
            <video
              ref={liveVideoRef}
              muted
              playsInline
              className="vizora-seller-video-player"
            />
            <span className="text-xs" style={{ color: 'var(--color-danger)', fontWeight: 600 }}>
              Recording live camera feed... Move steadily around the product.
            </span>
          </div>
        )}

        {!isRecording && videoUrl && (
          <div className="vizora-seller-video-box">
            <div className="flex items-center justify-between" style={{ marginBottom: '8px' }}>
              <span className="text-xs" style={{ fontWeight: 600 }}>
                {videoLabel || 'Selected 360° Video Preview'}
              </span>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                leftIcon={<X size={13} />}
                onClick={handleRemoveVideo}
              >
                Remove Video
              </Button>
            </div>
            <video src={videoUrl} controls className="vizora-seller-video-player" />
          </div>
        )}
      </section>

      {/* 3. Optional 3D Model Reference */}
      <section className="vizora-seller-media-block">
        <div className="vizora-seller-media-header">
          <div>
            <h3 className="h4" style={{ margin: 0, fontSize: 'var(--font-size-base)' }}>
              Optional 3D Model Reference (.glb / .gltf)
            </h3>
            <p className="text-xs text-muted" style={{ margin: '2px 0 0' }}>
              Attach an existing GLB/GLTF asset to preview in the 3D viewer, or leave blank.
            </p>
          </div>
          <Box size={18} className="text-accent" />
        </div>

        <div className="vizora-seller-sample-chips">
          {SAMPLE_3D_MODEL_OPTIONS.map((opt) => (
            <button
              key={opt.url}
              type="button"
              className={`vizora-seller-filter-pill ${
                modelUrl === opt.url ? 'vizora-seller-filter-pill--active' : ''
              }`}
              onClick={() => onChangeModelUrl(modelUrl === opt.url ? '' : opt.url)}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <Input
          label="Custom Model URL (Optional)"
          placeholder="/models/chair.glb or https://.../model.glb"
          value={modelUrl}
          onChange={(e) => onChangeModelUrl(e.target.value)}
          error={modelUrlError}
          helperText="Only used when a valid .glb or .gltf asset path is supplied."
        />
      </section>
    </div>
  );
};

export default MediaUploadSection;
