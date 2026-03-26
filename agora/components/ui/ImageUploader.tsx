'use client';

import React, { useState, useRef } from 'react';
import axios from 'axios';

export interface ImageUploaderProps {
  value?: string;
  onChange: (url: string, publicId: string) => void;
  onRemove?: () => void;
  folder?: string;
  zone?: string;
  aspectRatio?: '16/9' | '1/1' | '4/3';
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({
  value,
  onChange,
  onRemove,
  folder = 'articles',
  zone,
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
    // Validate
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
          'Authorization': `Bearer ${token}`,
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
    } catch (err: any) {
      const errorMessage =
        err.response?.data?.message || 'Erreur lors du téléchargement';
      setError(errorMessage);
      setUploading(false);
      setProgress(0);
    }
  };

  const handleUrlUpload = async () => {
    if (!urlInput.trim()) {
      setError('Veuillez entrer une URL valide');
      return;
    }

    // Basic URL validation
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
            'Authorization': `Bearer ${token}`,
          },
        }
      );

      onChange(response.data.url, response.data.publicId);
      setUploading(false);
      setProgress(0);
      setShowUrlInput(false);
      setUrlInput('');
    } catch (err: any) {
      const errorMessage =
        err.response?.data?.message || 'Erreur lors du téléchargement';
      setError(errorMessage);
      setUploading(false);
      setProgress(0);
    }
  };

  const handleDeleteImage = async () => {
    if (!value) return;

    try {
      const token = localStorage.getItem('agora_token');
      // Extract publicId from URL
      // This is a simplified approach - in production, you'd store publicId separately
      const publicId = localStorage.getItem('lastImagePublicId') || '';

      if (publicId) {
        await axios.delete(`${API_URL}/upload/image`, {
          headers: {
            'Authorization': `Bearer ${token}`,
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
          className={`border-2 border-dashed rounded-2xl p-8 text-center transition-colors ${
            isDragging
              ? 'border-yellow-400 bg-yellow-400/5'
              : 'border-gray-700 bg-gray-900'
          }`}
        >
          {uploading ? (
            <div className="space-y-4">
              <div className="animate-spin text-4xl">⟳</div>
              <p className="text-gray-300">Upload en cours...</p>
              <div className="w-full bg-gray-700 rounded-full h-2 overflow-hidden">
                <div
                  className="bg-red-500 h-full transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <p className="text-sm text-gray-400">{progress}%</p>
            </div>
          ) : (
            <>
              <div className="text-5xl mb-4 text-gray-500">🖼️</div>
              <p className="text-white font-semibold mb-2">
                Glisse une image ici
              </p>
              <p className="text-gray-400 text-sm mb-4">ou</p>
              <div className="flex gap-3 justify-center flex-wrap">
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg font-semibold transition-colors duration-200 flex items-center gap-2"
                >
                  📁 Depuis mon PC
                </button>
                <button
                  onClick={() => setShowUrlInput(true)}
                  className="bg-gray-700 hover:bg-gray-600 text-white px-4 py-2 rounded-lg font-semibold transition-colors duration-200 flex items-center gap-2"
                >
                  🔗 Depuis une URL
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
        <div className="relative rounded-2xl overflow-hidden group">
          <div style={aspectRatioStyle[aspectRatio]} className="relative">
            <img
              src={value}
              alt="Preview"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors duration-300 flex items-center justify-center gap-3">
            <button
              onClick={() => setShowUrlInput(false)}
              className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg font-semibold opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center gap-2"
            >
              🔄 Changer
            </button>
            <button
              onClick={handleDeleteImage}
              className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-semibold opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center gap-2"
            >
              🗑️ Supprimer
            </button>
          </div>
        </div>
      )}

      {error && (
        <div className="mt-3 p-3 bg-red-500/10 border border-red-500 rounded-lg text-red-400 text-sm flex justify-between items-center">
          <span>{error}</span>
          <button
            onClick={() => setError(null)}
            className="text-red-400 hover:text-red-300"
          >
            ✕
          </button>
        </div>
      )}

      {showUrlInput && (
        <div className="mt-4 p-4 bg-gray-800 rounded-lg border border-gray-700">
          <p className="text-white font-semibold mb-3">Coller l'URL de l'image</p>
          <div className="flex gap-2">
            <input
              type="url"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="https://exemple.com/image.jpg"
              className="flex-1 bg-gray-700 text-white px-3 py-2 rounded border border-gray-600 focus:border-red-500 focus:outline-none"
              onKeyPress={(e) => {
                if (e.key === 'Enter') handleUrlUpload();
              }}
            />
            <button
              onClick={handleUrlUpload}
              disabled={uploading}
              className="bg-red-500 hover:bg-red-600 disabled:opacity-50 text-white px-4 py-2 rounded font-semibold transition-colors duration-200"
            >
              Confirmer
            </button>
            <button
              onClick={() => {
                setShowUrlInput(false);
                setUrlInput('');
              }}
              className="bg-gray-700 hover:bg-gray-600 text-white px-4 py-2 rounded transition-colors duration-200"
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
