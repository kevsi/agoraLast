'use client';

import { useRef, useState } from 'react';
import type { Editor } from '@tiptap/react';
import { ImagePlus, LoaderCircle } from 'lucide-react';

interface ImageUploadButtonProps {
  editor: Editor | null;
}

/** Bouton d'insertion d'image : le fichier est lu en base64 puis inséré dans l'éditeur. */
export function ImageUploadButton({ editor }: ImageUploadButtonProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editor) return;

    if (!file.type.match(/^image\/(jpeg|png|webp|gif)$/)) {
      alert('Veuillez sélectionner une image JPEG, PNG, WebP ou GIF');
      return;
    }

    setIsUploading(true);

    try {
      const reader = new FileReader();
      reader.onload = () => {
        editor.chain().focus().setImage({ src: reader.result as string }).run();
        setIsUploading(false);
      };
      reader.onerror = () => {
        console.error('Erreur lors de la lecture du fichier');
        setIsUploading(false);
      };
      reader.readAsDataURL(file);
    } catch (error) {
      console.error('Erreur lors de la lecture du fichier:', error);
      setIsUploading(false);
    }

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
        aria-label="Ajouter une image"
        title="Ajouter une image"
        className="rounded-xs p-2 text-ink-muted transition-colors duration-150 hover:bg-surface-2 hover:text-ink disabled:pointer-events-none disabled:opacity-45"
      >
        {isUploading ? (
          <LoaderCircle aria-hidden="true" className="size-5 animate-spin" />
        ) : (
          <ImagePlus aria-hidden="true" className="size-5" />
        )}
      </button>
    </>
  );
}

export default ImageUploadButton;
