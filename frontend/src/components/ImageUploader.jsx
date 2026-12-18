import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Upload,
  RefreshCw,
  X,
  Trash2,
  Plus,
  AlertTriangle,
  Leaf,
  CheckCircle2,
  ScanLine,
} from 'lucide-react';
import { translations, localizeCropName } from '../i18n/translations';
import './ImageUploader.css';

const SAMPLE_LEAVES = [
  { crop: 'Tomato', url: '/images/leaf-diseased-scan.jpg', filename: 'sample-early-blight-leaf.jpg' },
  { crop: 'Potato', url: '/images/crop-potato.jpg', filename: 'sample-potato.jpg' },
  { crop: 'Corn', url: '/images/crop-corn.jpg', filename: 'sample-corn.jpg' },
  { crop: 'Strawberry', url: '/images/crop-strawberry.jpg', filename: 'sample-strawberry.jpg' },
];

export default function ImageUploader({
  images,
  onImagesChange,
  onSampleCropHint,
  maxImages = 3,
  lang = 'en',
  disabled = false,
  isScanning = false,
  mode = 'single', // 'single' (dropzone + previews) | 'comparison' (3 fixed comparison slots)
}) {
  const [isDragging, setIsDragging] = useState(false);
  const [loadingSample, setLoadingSample] = useState('');
  const [errorMessage, setErrorMessage] = useState(null);
  const [replaceIndex, setReplaceIndex] = useState(null);

  const fileInputRef = useRef(null);
  const replaceInputRef = useRef(null);
  const idCounterRef = useRef(1);

  const t = translations[lang] || translations.en;

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const readImageDimensions = (previewUrl, itemId) => {
    const imgObj = new window.Image();
    imgObj.onload = () => {
      onImagesChange((prev) =>
        prev.map((entry) =>
          entry.id === itemId
            ? {
                ...entry,
                width: imgObj.naturalWidth,
                height: imgObj.naturalHeight,
              }
            : entry
        )
      );
    };
    imgObj.src = previewUrl;
  };

  const validateSingleFile = (file) => {
    const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
    const maxSizeBytes = 10 * 1024 * 1024;
    if (!validTypes.includes(file.type)) {
      return t.errorFileType;
    }
    if (file.size > maxSizeBytes) {
      return t.errorFileSize;
    }
    return null;
  };

  const addFiles = (selectedFiles) => {
    setErrorMessage(null);
    const remainingSlots = maxImages - images.length;
    if (remainingSlots <= 0) {
      setErrorMessage(t.errorMaxImages);
      return;
    }

    const filesToProcess = selectedFiles.slice(0, remainingSlots);
    const newItems = [];

    for (const file of filesToProcess) {
      const validationErr = validateSingleFile(file);
      if (validationErr) {
        setErrorMessage(validationErr);
        continue;
      }

      const previewUrl = URL.createObjectURL(file);
      idCounterRef.current += 1;
      const itemId = `leaf-${idCounterRef.current}-${file.name}`;
      newItems.push({
        id: itemId,
        file,
        preview: previewUrl,
        name: file.name,
        size: formatFileSize(file.size),
        width: null,
        height: null,
      });
      readImageDimensions(previewUrl, itemId);
    }

    if (newItems.length > 0) {
      onImagesChange([...images, ...newItems]);
    }
  };

  const handleReplaceSelect = (e) => {
    const targetIdx = replaceIndex;
    setReplaceIndex(null);
    const file = e.target.files?.[0];
    if (replaceInputRef.current) {
      replaceInputRef.current.value = '';
    }
    if (!file || targetIdx === null || disabled) return;

    const validationErr = validateSingleFile(file);
    if (validationErr) {
      setErrorMessage(validationErr);
      return;
    }

    const oldItem = images[targetIdx];
    if (oldItem?.preview) {
      URL.revokeObjectURL(oldItem.preview);
    }

    const previewUrl = URL.createObjectURL(file);
    idCounterRef.current += 1;
    const itemId = `leaf-${idCounterRef.current}-${file.name}`;
    const replacement = {
      id: itemId,
      file,
      preview: previewUrl,
      name: file.name,
      size: formatFileSize(file.size),
      width: null,
      height: null,
    };

    const next = [...images];
    if (targetIdx < next.length) {
      next[targetIdx] = replacement;
    } else {
      next.push(replacement);
    }
    onImagesChange(next);
    readImageDimensions(previewUrl, itemId);
    setErrorMessage(null);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    if (disabled || images.length >= maxImages) return;
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (disabled || images.length >= maxImages) return;
    if (e.dataTransfer.files?.length > 0) {
      addFiles(Array.from(e.dataTransfer.files));
    }
  };

  const handleFileSelect = (e) => {
    if (e.target.files?.length > 0) {
      addFiles(Array.from(e.target.files));
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleRemove = (indexToRemove) => {
    if (disabled) return;
    const removedItem = images[indexToRemove];
    if (removedItem?.preview) {
      URL.revokeObjectURL(removedItem.preview);
    }
    onImagesChange(images.filter((_, idx) => idx !== indexToRemove));
    setErrorMessage(null);
  };

  const handleClearAll = () => {
    if (disabled) return;
    images.forEach((img) => {
      if (img.preview) URL.revokeObjectURL(img.preview);
    });
    onImagesChange([]);
    setErrorMessage(null);
  };

  const getSlotLabel = (idx) => {
    if (idx === 0) return t.primaryLeaf;
    if (idx === 1) return t.angleLeaf2;
    return t.angleLeaf3;
  };

  const handlePickSample = async (sample) => {
    if (disabled || loadingSample) return;
    if (images.length >= maxImages) {
      setErrorMessage(t.errorMaxImages);
      return;
    }
    setLoadingSample(sample.filename);
    setErrorMessage(null);
    try {
      const res = await fetch(sample.url);
      if (!res.ok) throw new Error('Unable to load sample image');
      const blob = await res.blob();
      const file = new File([blob], sample.filename, {
        type: blob.type || 'image/jpeg',
      });
      addFiles([file]);
      if (onSampleCropHint && images.length === 0) {
        onSampleCropHint(sample.crop);
      }
    } catch {
      setErrorMessage('Could not load sample image.');
    } finally {
      setLoadingSample('');
    }
  };

  const slots = [0, 1, 2];

  return (
    <div className="image-uploader-wrapper">
      <input
        ref={replaceInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        style={{ display: 'none' }}
        onChange={handleReplaceSelect}
        disabled={disabled}
      />

      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept="image/jpeg,image/png,image/webp"
        style={{ display: 'none' }}
        onChange={handleFileSelect}
        disabled={disabled}
      />

      <div className="uploader-header">
        <div>
          <h3 className="uploader-title">
            {mode === 'comparison' ? t.compareTitle : t.uploadSectionTitle}
          </h3>
          <p className="uploader-subtitle">
            {mode === 'comparison' ? t.compareSubtitle : t.uploadSectionSubtitle}
          </p>
        </div>
        <div className="uploader-counter-badge">
          {images.length} / {maxImages} {t.imagesWord}
        </div>
      </div>

      <AnimatePresence>
        {errorMessage && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="uploader-error-banner"
            role="alert"
          >
            <AlertTriangle size={17} />
            <span>{errorMessage}</span>
            <button
              type="button"
              className="error-dismiss-btn"
              onClick={() => setErrorMessage(null)}
              aria-label="Dismiss error"
            >
              ×
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {mode === 'comparison' ? (
        /* Reference Panel 7: Explicit Three-Card Multi-Image Comparison Board */
        <div
          className={`comparison-three-grid ${isDragging ? 'dragging' : ''}`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          {slots.map((slotIdx) => {
            const item = images[slotIdx];
            if (item) {
              return (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className={`preview-card comparison-slot ${isScanning ? 'is-scanning' : ''}`}
                >
                  <div className="preview-badge">{getSlotLabel(slotIdx)}</div>
                  <div className="preview-img-container tall">
                    <img
                      src={item.preview}
                      alt={`${t.imageTabPrefix} ${slotIdx + 1}`}
                      className="preview-img"
                    />
                    {isScanning && (
                      <div className="ai-scan-overlay" aria-live="polite">
                        <div className="ai-scan-laser" />
                        <span className="ai-scan-chip">
                          <ScanLine size={14} /> {t.aiScanningLabel}
                        </span>
                      </div>
                    )}
                    {!disabled && (
                      <div className="preview-card-controls">
                        <button
                          type="button"
                          className="preview-ctrl-btn replace"
                          onClick={() => {
                            setReplaceIndex(slotIdx);
                            replaceInputRef.current?.click();
                          }}
                          title={t.replaceImage}
                          aria-label={`${t.replaceImage} ${slotIdx + 1}`}
                        >
                          <RefreshCw size={13} />
                        </button>
                        <button
                          type="button"
                          className="preview-ctrl-btn remove"
                          onClick={() => handleRemove(slotIdx)}
                          title={t.removeImage}
                          aria-label={`${t.removeImage} ${slotIdx + 1}`}
                        >
                          <X size={14} />
                        </button>
                      </div>
                    )}
                  </div>
                  <div className="preview-info">
                    <div className="preview-name-row">
                      <span className="preview-name" title={item.name}>
                        {item.name}
                      </span>
                      <span className="preview-size">{item.size}</span>
                    </div>
                    <div className="preview-quality-row">
                      <CheckCircle2 size={12} />
                      <span>
                        {item.width && item.height
                          ? `${item.width} × ${item.height} px`
                          : 'Image Ready'}
                      </span>
                    </div>
                  </div>
                </motion.div>
              );
            }

            return (
              <button
                key={`slot-empty-${slotIdx}`}
                type="button"
                className="comparison-empty-slot"
                disabled={disabled}
                onClick={() => fileInputRef.current?.click()}
              >
                <span className="placeholder-plus">
                  <Plus size={20} />
                </span>
                <strong className="comp-slot-title">{getSlotLabel(slotIdx)}</strong>
                <span className="comp-slot-sub">{t.btnBrowse}</span>
              </button>
            );
          })}
        </div>
      ) : (
        /* Reference Panel 5: Large Drag & Drop Upload Zone */
        <>
          {images.length < maxImages && (
            <motion.div
              animate={{
                scale: isDragging ? 1.015 : 1,
              }}
              transition={{ duration: 0.18 }}
              className={`dropzone ${isDragging ? 'dragging' : ''} ${disabled ? 'disabled' : ''}`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => !disabled && fileInputRef.current?.click()}
            >
              <motion.div
                animate={isDragging ? { y: -4, scale: 1.08 } : { y: 0, scale: 1 }}
                className="dropzone-icon-ring"
              >
                <Upload size={26} />
              </motion.div>
              <p className="dropzone-prompt">{t.dragDropText}</p>
              <span className="dropzone-hint">{t.supportedFormats}</span>
              <button
                type="button"
                className="btn-browse"
                disabled={disabled}
                onClick={(e) => {
                  e.stopPropagation();
                  fileInputRef.current?.click();
                }}
              >
                <Leaf size={15} />
                <span>{t.btnBrowse}</span>
              </button>
            </motion.div>
          )}

          {images.length > 0 && (
            <div className="previews-section">
              <div className="previews-header">
                <span className="previews-count-text">
                  {t.selectedLeafPhotos} ({images.length}/{maxImages})
                </span>
                <button
                  type="button"
                  className="btn-clear-all"
                  onClick={handleClearAll}
                  disabled={disabled}
                >
                  <Trash2 size={14} />
                  <span>{t.clearAll}</span>
                </button>
              </div>

              <div className="previews-grid">
                <AnimatePresence>
                  {images.map((item, index) => (
                    <motion.div
                      key={item.id}
                      layout
                      initial={{ opacity: 0, scale: 0.94 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.92 }}
                      transition={{ duration: 0.22 }}
                      className={`preview-card ${isScanning ? 'is-scanning' : ''}`}
                    >
                      <div className="preview-badge">{getSlotLabel(index)}</div>

                      <div className="preview-img-container">
                        <img
                          src={item.preview}
                          alt={`${t.imageTabPrefix} ${index + 1}`}
                          className="preview-img"
                        />

                        {isScanning && (
                          <div className="ai-scan-overlay" aria-live="polite">
                            <div className="ai-scan-laser" />
                            <span className="ai-scan-chip">
                              <ScanLine size={14} /> {t.aiScanningLabel}
                            </span>
                          </div>
                        )}

                        {!disabled && (
                          <div className="preview-card-controls">
                            <button
                              type="button"
                              className="preview-ctrl-btn replace"
                              onClick={() => {
                                setReplaceIndex(index);
                                replaceInputRef.current?.click();
                              }}
                              title={t.replaceImage}
                              aria-label={`${t.replaceImage} ${index + 1}`}
                            >
                              <RefreshCw size={13} />
                            </button>
                            <button
                              type="button"
                              className="preview-ctrl-btn remove"
                              onClick={() => handleRemove(index)}
                              title={t.removeImage}
                              aria-label={`${t.removeImage} ${index + 1}`}
                            >
                              <X size={14} />
                            </button>
                          </div>
                        )}
                      </div>

                      <div className="preview-info">
                        <div className="preview-name-row">
                          <span className="preview-name" title={item.name}>
                            {item.name}
                          </span>
                          <span className="preview-size">{item.size}</span>
                        </div>
                        <div className="preview-quality-row">
                          <CheckCircle2 size={12} />
                          <span>
                            {item.width && item.height
                              ? `${item.width} × ${item.height} px (${
                                  item.width >= 224 && item.height >= 224
                                    ? 'Resolution OK'
                                    : 'Low Res (<224px)'
                                })`
                              : 'Image Ready'}
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>

                {images.length < maxImages && !isScanning && (
                  <div
                    className="preview-card-placeholder"
                    onClick={() => !disabled && fileInputRef.current?.click()}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        if (!disabled) fileInputRef.current?.click();
                      }
                    }}
                  >
                    <div className="placeholder-content">
                      <span className="placeholder-plus">
                        <Plus size={18} />
                      </span>
                      <span className="placeholder-text">
                        {t.addImagePrefix} {images.length + 1} {t.optionalTag}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      )}

      {mode === 'comparison' && images.length > 0 && !isScanning && (
        <div className="previews-header" style={{ marginTop: '0.9rem', marginBottom: 0 }}>
          <span className="dropzone-hint">{t.supportedFormats}</span>
          <button
            type="button"
            className="btn-clear-all"
            onClick={handleClearAll}
            disabled={disabled}
          >
            <Trash2 size={14} />
            <span>{t.clearAll}</span>
          </button>
        </div>
      )}

      {/* Sample Images Strip Matching Reference Panel 5 */}
      {images.length < maxImages && !isScanning && (
        <div className="sample-leaves-strip">
          <span className="sample-strip-label">
            {loadingSample ? t.sampleImagesLoading : t.sampleImagesTitle}
          </span>
          <div className="sample-thumbs-row">
            {SAMPLE_LEAVES.map((sm) => (
              <button
                key={sm.filename}
                type="button"
                className="sample-thumb-btn"
                disabled={disabled || Boolean(loadingSample)}
                onClick={() => void handlePickSample(sm)}
                title={localizeCropName(sm.crop, lang)}
              >
                <img src={sm.url} alt={localizeCropName(sm.crop, lang)} />
                <span>{localizeCropName(sm.crop, lang)}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
