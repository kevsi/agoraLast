/**
 * Image utilities for handling article cover images
 * Supports NewsAPI URLs, Cloudinary, local storage, and fallbacks
 */

// Default placeholders by zone
const ZONE_PLACEHOLDERS: Record<string, string> = {
  pulse: '/images/placeholders/pulse.svg',
  savoir: '/images/placeholders/savoir.svg',
  avis: '/images/placeholders/avis.svg',
  place: '/images/placeholders/place.svg',
  forum: '/images/placeholders/forum.svg',
};

const DEFAULT_PLACEHOLDER = '/images/placeholders/pulse.svg';

/**
 * Get a valid image URL with fallback strategy
 * 1. Use provided image if valid
 * 2. Fall back to zone-specific placeholder
 */
export function getImageUrl(
  coverImage: string | null | undefined,
  zone: string = 'pulse'
): string {
  // If no image provided, use placeholder
  if (!coverImage || coverImage.trim() === '') {
    return ZONE_PLACEHOLDERS[zone] || DEFAULT_PLACEHOLDER;
  }

  // Check if it's a Cloudinary URL or external URL
  if (coverImage.startsWith('http')) {
    return coverImage;
  }

  // Chemin servi par AGORA : uniquement ses propres racines d'assets. Un chemin relatif
  // venu d'un site source (« /static/browse/… ») renverrait un 404 ; on retombe alors
  // sur le visuel de zone.
  if (/^\/(og|images)\//.test(coverImage)) {
    return coverImage;
  }

  // Default: use placeholder
  return ZONE_PLACEHOLDERS[zone] || DEFAULT_PLACEHOLDER;
}

/**
 * Get Cloudinary optimized URL
 */
export function getCloudinaryUrl(
  publicId: string,
  options: { width?: number; height?: number; quality?: string } = {}
): string {
  const { width = 800, quality = 'auto' } = options;
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;

  if (!cloudName) {
    console.warn('NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME not configured');
    return '';
  }

  return `https://res.cloudinary.com/${cloudName}/image/upload/w_${width},q_${quality},f_auto/${publicId}`;
}

/**
 * Blur placeholder for Next.js Image component
 * Minimal base64 encoded 1x1 transparent PNG
 */
export const blurDataUrl =
  'data:image/svg+xml;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';

/**
 * Responsive image sizes for different breakpoints
 */
export const imageSizes = {
  articleCard: '(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw',
  articleLarge: '100vw',
  thumbnail: '(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 25vw',
  avatar: '(max-width: 768px) 100px, 150px',
};

