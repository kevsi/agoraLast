'use client';

import { useRef, useState } from 'react';
import { Editor } from '@tiptap/react';

interface ImageUploadButtonProps {
  editor: Editor | null;
}

/**
 * Bouton pour uploader une image dans l'éditeur
 * L'image est convertie en base64 et insérée directement
 */
export function ImageUploadButton({ editor }: ImageUploadButtonProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editor) return;

    // Vérifie le type de fichier
    if (!file.type.match(/^image\/(jpeg|png|webp|gif)$/)) {
      alert('Veuillez sélectionner une image JPEG, PNG, WebP ou GIF');
      return;
    }

    setIsUploading(true);

    try {
      // Lit le fichier en base64
      const reader = new FileReader();
      reader.onload = () => {
        const base64 = reader.result as string;
        editor.chain().focus().setImage({ src: base64 }).run();
        setIsUploading(false);
      };
      reader.onerror = () => {
        console.error('Erreur lors de la lecture du fichier');
        setIsUploading(false);
      };
      reader.readAsDataURL(file);
    } catch (error) {
      console.error('Erreur lors de l\'upload:', error);
      setIsUploading(false);
    }

    // Réinitialise l'input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        onChange={handleFileChange}
        className="hidden"
      />
      <button
        type="button"
        onClick={handleClick}
        disabled={isUploading || !editor}
        className="p-2 rounded hover:bg-white/5 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        title="Ajouter une image"
      >
        {isUploading ? (
          <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
        ) : (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        )}
      </button>
    </>
  );
}
