import { useState, useRef } from 'react';
import { translations } from '../i18n/translations';
import './ImageUploader.css';

export default function ImageUploader({
  images,
  onImagesChange,
  maxImages = 3,
  lang = 'en',
  disabled = false,
}) {
  const [isDragging, setIsDragging] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);
  const fileInputRef = useRef(null);

  const t = translations[lang] || translations.en;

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

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      addFiles(Array.from(e.dataTransfer.files));
    }
  };

  const handleFileSelect = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      addFiles(Array.from(e.target.files));
    }
    // Reset file input so same file can be re-selected if removed
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const addFiles = (selectedFiles) => {
    setErrorMessage(null);

    const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
    const maxSizeBytes = 10 * 1024 * 1024; // 10 MB

    const remainingSlots = maxImages - images.length;
    if (remainingSlots <= 0) {
      setErrorMessage(t.errorMaxImages);
      return;
    }

    const filesToProcess = selectedFiles.slice(0, remainingSlots);
    const newItems = [];

    for (const file of filesToProcess) {
      if (!validTypes.includes(file.type)) {
        setErrorMessage(t.errorFileType);
        continue;
      }
      if (file.size > maxSizeBytes) {
        setErrorMessage(t.errorFileSize);
        continue;
      }

      const previewUrl = URL.createObjectURL(file);
      newItems.push({
        id: `${file.name}-${Date.now()}-${Math.random()}`,
        file,
        preview: previewUrl,
        name: file.name,
        size: formatFileSize(file.size),
      });
    }

    if (newItems.length > 0) {
      onImagesChange([...images, ...newItems]);
    }
  };

  const handleRemove = (indexToRemove) => {
    if (disabled) return;
    const removedItem = images[indexToRemove];
    if (removedItem && removedItem.preview) {
      URL.revokeObjectURL(removedItem.preview);
    }
    const updated = images.filter((_, idx) => idx !== indexToRemove);
    onImagesChange(updated);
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

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const getSlotLabel = (idx) => {
    if (idx === 0) return t.primaryLeaf;
    if (idx === 1) return t.angleLeaf2;
    return t.angleLeaf3;
  };

  return (
    <div className="image-uploader-wrapper">
      <div className="uploader-header">
        <div>
          <h3 className="uploader-title">{t.uploadSectionTitle}</h3>
          <p className="uploader-subtitle">{t.uploadSectionSubtitle}</p>
        </div>
        <div className="uploader-counter-badge">
          {images.length} / {maxImages} {t.imagesWord}
        </div>
      </div>

      {errorMessage && (
        <div className="uploader-error-banner" role="alert">
          <span className="error-icon">⚠️</span>
          <span>{errorMessage}</span>
          <button
            type="button"
            className="error-dismiss-btn"
            onClick={() => setErrorMessage(null)}
          >
            ×
          </button>
        </div>
      )}

      {/* Drop Zone */}
      {images.length < maxImages && (
        <div
          className={`dropzone ${isDragging ? 'dragging' : ''} ${disabled ? 'disabled' : ''}`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => !disabled && fileInputRef.current?.click()}
        >
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp"
            style={{ display: 'none' }}
            onChange={handleFileSelect}
            disabled={disabled}
          />
          <div className="dropzone-icon">🍃</div>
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
            {t.btnBrowse}
          </button>
        </div>
      )}

      {/* Selected Images Grid */}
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
              🗑️ {t.clearAll}
            </button>
          </div>

          <div className="previews-grid">
            {images.map((item, index) => (
              <div key={item.id} className="preview-card">
                <div className="preview-badge">{getSlotLabel(index)}</div>
                <div className="preview-img-container">
                  <img
                    src={item.preview}
                    alt={`${t.imageTabPrefix} ${index + 1}`}
                    className="preview-img"
                  />
                  {!disabled && (
                    <button
                      type="button"
                      className="preview-remove-btn"
                      onClick={() => handleRemove(index)}
                      title={t.removeImage}
                      aria-label={t.removeImage}
                    >
                      ✕
                    </button>
                  )}
                </div>
                <div className="preview-info">
                  <span className="preview-name" title={item.name}>
                    {item.name}
                  </span>
                  <span className="preview-size">{item.size}</span>
                </div>
              </div>
            ))}

            {/* Empty placeholder slot if < maxImages */}
            {images.length < maxImages && (
              <div
                className="preview-card-placeholder"
                onClick={() => !disabled && fileInputRef.current?.click()}
              >
                <div className="placeholder-content">
                  <span className="placeholder-plus">+</span>
                  <span className="placeholder-text">
                    {t.addImagePrefix} {images.length + 1} {t.optionalTag}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
