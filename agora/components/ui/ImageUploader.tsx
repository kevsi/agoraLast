'use client';

import React, { useState, useRef } from 'react';
import axios from 'axios';
import { FolderOpen, Image as ImageIcon, Link2, Loader2, RefreshCw, Trash2, X } from 'lucide-react';
import { buttonStyles } from './button-styles';

export interface ImageUploaderProps {
  value?: string;
  onChange: (url: string, publicId: string) => void;
  onRemove?: () => void;
  /** Acceptes pour compatibilite : l'endpoint deduit le dossier. */
  folder?: string;
  zone?: string;
  aspectRatio?: '16/9' | '1/1' | '4/3';
}

/** Message lisible d'une erreur axios, sans `any` : le corps d'API porte `message`. */
function apiErrorMessage(err: unknown, fallback: string): string {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data as { message?: string } | undefined;
    if (data?.message) return data.message;
  }
  return fallback;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({
  value,
  onChange,
  onRemove,
  aspectRatio = '16/9',
}) => {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [urlInput, setUrlInput] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

  const validateImageFile = (file: File): string | null => {
    const maxSize = 5 * 1024 * 1024; // 5MB
    const allowedMimes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

    if (file.size > maxSize) {
      return 'Le fichier est trop volumineux (max 5MB)';
    }

    if (!allowedMimes.includes(file.type)) {
      return 'Format de fichier non supporté. Utilisez JPG, PNG, WebP ou GIF.';
    }

    return null;
  };

  const handleFileUpload = async (file: File) => {
    const validationError = validateImageFile(file);
    if (validationError) {
      setError(validationError);
      setTimeout(() => setError(null), 4000);
      return;
    }

    setUploading(true);
    setError(null);
    setProgress(0);

    try {
      const formData = new FormData();
      formData.append('image', file);

      const token = localStorage.getItem('agora_token');

      const response = await axios.post(`${API_URL}/upload/image`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress: (progressEvent) => {
          if (progressEvent.total) {
            const percentCompleted = Math.round(
              (progressEvent.loaded * 100) / progressEvent.total
            );
            setProgress(percentCompleted);
          }
        },
      });

      onChange(response.data.url, response.data.publicId);
      setUploading(false);
      setProgress(0);
    } catch (err) {
      setError(apiErrorMessage(err, 'Erreur lors du téléchargement'));
      setUploading(false);
      setProgress(0);
    }
  };

  const handleUrlUpload = async () => {
    if (!urlInput.trim()) {
      setError('Veuillez entrer une URL valide');
      return;
    }

    try {
      new URL(urlInput);
    } catch {
      setError('URL invalide');
      return;
    }

    setUploading(true);
    setError(null);
    setProgress(0);

    try {
      const token = localStorage.getItem('agora_token');

      const response = await axios.post(
        `${API_URL}/upload/image-url`,
        { url: urlInput },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      onChange(response.data.url, response.data.publicId);
      setUploading(false);
      setProgress(0);
      setShowUrlInput(false);
      setUrlInput('');
    } catch (err) {
      setError(apiErrorMessage(err, 'Erreur lors du téléchargement'));
      setUploading(false);
      setProgress(0);
    }
  };

  const handleDeleteImage = async () => {
    if (!value) return;

    try {
      const token = localStorage.getItem('agora_token');
      // `publicId` est mémorisé à part : il ne se déduit pas de l'URL.
      const publicId = localStorage.getItem('lastImagePublicId') || '';

      if (publicId) {
        await axios.delete(`${API_URL}/upload/image`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          data: { publicId },
        });
      }

      onRemove?.();
    } catch (err) {
      console.error('Error deleting image:', err);
    }
  };

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFileUpload(files[0]);
    }
  };

  const aspectRatioStyle = {
    '16/9': { aspectRatio: '16 / 9' },
    '1/1': { aspectRatio: '1 / 1' },
    '4/3': { aspectRatio: '4 / 3' },
  };

  return (
    <div className="w-full">
      {!value ? (
        <div
          onDragEnter={handleDragEnter}
          onDragLeave={handleDragLeave}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          className={`rounded-lg border-2 border-dashed p-8 text-center transition-colors duration-150 ${
            isDragging ? 'border-accent bg-accent/5' : 'border-line bg-surface-2'
          }`}
        >
          {uploading ? (
            <div className="space-y-4">
              <Loader2 aria-hidden="true" className="mx-auto size-8 animate-spin text-accent" />
              <p className="text-ink-muted">Envoi en cours…</p>
              <div className="h-2 w-full overflow-hidden rounded-full bg-surface-3">
                <div
                  className="h-full bg-accent transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <p className="text-sm tabular-nums text-ink-subtle">{progress}%</p>
            </div>
          ) : (
            <>
              <ImageIcon aria-hidden="true" className="mx-auto mb-4 size-10 text-ink-subtle" />
              <p className="mb-2 font-semibold text-ink">Glisse une image ici</p>
              <p className="mb-4 text-sm text-ink-muted">ou</p>
              <div className="flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className={buttonStyles('primary', 'md')}
                >
                  <FolderOpen aria-hidden="true" className="size-4" />
                  Depuis mon PC
                </button>
                <button
                  type="button"
                  onClick={() => setShowUrlInput(true)}
                  className={buttonStyles('secondary', 'md')}
                >
                  <Link2 aria-hidden="true" className="size-4" />
                  Depuis une URL
                </button>
              </div>
            </>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            hidden
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFileUpload(file);
            }}
          />
        </div>
      ) : (
        <div className="group relative overflow-hidden rounded-lg">
          <div style={aspectRatioStyle[aspectRatio]} className="relative">
            {/* eslint-disable-next-line @next/next/no-img-element -- aperçu d'une image déjà téléversée */}
            <img src={value} alt="Aperçu de l'image" className="size-full object-cover" />
          </div>
          <div className="absolute inset-0 flex items-center justify-center gap-3 bg-bg/0 transition-colors duration-300 group-hover:bg-bg/60">
            <button
              type="button"
              onClick={() => setShowUrlInput(false)}
              className={`${buttonStyles('secondary', 'sm')} opacity-0 transition-opacity duration-300 group-hover:opacity-100`}
            >
              <RefreshCw aria-hidden="true" className="size-4" />
              Changer
            </button>
            <button
              type="button"
              onClick={handleDeleteImage}
              className={`${buttonStyles('secondary', 'sm')} text-zone-pulse opacity-0 transition-opacity duration-300 group-hover:opacity-100`}
            >
              <Trash2 aria-hidden="true" className="size-4" />
              Supprimer
            </button>
          </div>
        </div>
      )}

      {error && (
        <div className="mt-3 flex items-center justify-between gap-3 rounded-md border border-zone-pulse/30 bg-zone-pulse/10 p-3 text-sm text-zone-pulse">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setError(null)}
            aria-label="Masquer l'erreur"
            className="transition-colors duration-150 hover:text-ink"
          >
            <X aria-hidden="true" className="size-4" />
          </button>
        </div>
      )}

      {showUrlInput && (
        <div className="mt-4 rounded-md border border-line bg-surface-2 p-4">
          <p className="mb-3 font-semibold text-ink">Coller l&apos;URL de l&apos;image</p>
          <div className="flex gap-2">
            <label htmlFor="image-url-input" className="sr-only">
              URL de l&apos;image
            </label>
            <input
              id="image-url-input"
              type="url"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="https://exemple.com/image.jpg"
              className="min-w-0 flex-1 rounded-sm border border-line bg-surface-3 px-3 py-2 text-ink placeholder:text-ink-subtle focus:border-accent focus:outline-none"
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleUrlUpload();
              }}
            />
            <button
              type="button"
              onClick={handleUrlUpload}
              disabled={uploading}
              className={buttonStyles('primary', 'md')}
            >
              Confirmer
            </button>
            <button
              type="button"
              onClick={() => {
                setShowUrlInput(false);
                setUrlInput('');
              }}
              className={buttonStyles('secondary', 'md')}
            >
              Annuler
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ImageUploader;
