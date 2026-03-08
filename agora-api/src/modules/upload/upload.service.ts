import {
  BadRequestException,
  Injectable,
  Logger,
  InternalServerErrorException,
} from '@nestjs/common';
import { v2 as cloudinary } from 'cloudinary';
import * as fs from 'fs';
import * as path from 'path';

interface UploadResponse {
  url: string;
  publicId: string;
  width?: number;
  height?: number;
}

@Injectable()
export class UploadService {
  private readonly logger = new Logger(UploadService.name);

  constructor() {
    // Configure Cloudinary
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
    });
  }

  /**
   * Upload a file from multipart/form-data
   */
  async uploadFromFile(
    file: Express.Multer.File,
    folder: string,
  ): Promise<UploadResponse> {
    if (!file) {
      throw new BadRequestException('Aucun fichier fourni');
    }

    try {
      const result = await cloudinary.uploader.upload(file.path, {
        folder: `agora/${folder}`,
        quality: 'auto',
        fetch_format: 'auto',
        transformation: [{ width: 1200, crop: 'limit' }],
      });

      // Delete temporary file
      if (fs.existsSync(file.path)) {
        fs.unlinkSync(file.path);
      }

      return {
        url: result.secure_url,
        publicId: result.public_id,
        width: result.width,
        height: result.height,
      };
    } catch (error) {
      // Clean up temp file on error
      if (file.path && fs.existsSync(file.path)) {
        fs.unlinkSync(file.path);
      }
      this.logger.error('Upload failed:', error);
      throw new BadRequestException(
        'Erreur lors du téléchargement. Vérifiez le format et la taille du fichier.',
      );
    }
  }

  /**
   * Upload from a URL (typically from NewsAPI)
   */
  async uploadFromUrl(
    imageUrl: string,
    folder: string,
  ): Promise<UploadResponse> {
    if (!imageUrl || imageUrl.trim() === '') {
      throw new BadRequestException('URL invalide');
    }

    // Validate URL
    if (!imageUrl.startsWith('http://') && !imageUrl.startsWith('https://')) {
      throw new BadRequestException(
        'L\'URL doit commencer par http:// ou https://',
      );
    }

    try {
      // Verify it's an image by checking extension or content-type
      const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp'];
      const hasImageExtension = imageExtensions.some((ext) =>
        imageUrl.toLowerCase().includes(ext),
      );

      if (!hasImageExtension) {
        // Try to fetch headers to check content-type
        try {
          const response = await require('axios').head(imageUrl, {
            timeout: 5000,
          });
          const contentType = response.headers['content-type'];
          if (!contentType?.includes('image')) {
            throw new BadRequestException(
              'Le fichier ne semble pas être une image valide',
            );
          }
        } catch (err) {
          throw new BadRequestException(
            'Impossible de vérifier l\'URL. Assurez-vous qu\'elle pointe vers une image valide.',
          );
        }
      }

      const result = await cloudinary.uploader.upload(imageUrl, {
        folder: `agora/${folder}`,
        quality: 'auto',
        fetch_format: 'auto',
        resource_type: 'auto',
        transformation: [{ width: 1200, crop: 'limit' }],
      });

      return {
        url: result.secure_url,
        publicId: result.public_id,
        width: result.width,
        height: result.height,
      };
    } catch (error: any) {
      this.logger.error('URL upload failed:', error);

      // Handle specific error types
      if (error instanceof BadRequestException) {
        throw error;
      }

      throw new BadRequestException(
        error.message ||
          'Erreur lors du téléchargement depuis l\'URL. L\'image doit être accessible et être un format valide.',
      );
    }
  }

  /**
   * Delete image from Cloudinary
   */
  async deleteImage(publicId: string): Promise<void> {
    try {
      await cloudinary.uploader.destroy(publicId);
      this.logger.log(`Image supprimée: ${publicId}`);
    } catch (error) {
      this.logger.error(`Erreur lors de la suppression de ${publicId}:`, error);
      throw new InternalServerErrorException(
        'Erreur lors de la suppression de l\'image',
      );
    }
  }

  /**
   * Download and persist NewsAPI images to Cloudinary
   * Used by the crawler to convert temporary NewsAPI URLs to permanent ones
   */
  async downloadAndStoreNewsApiImage(newsApiUrl: string): Promise<string> {
    try {
      const uploadResponse = await this.uploadFromUrl(newsApiUrl, 'articles');
      this.logger.log(`Image NewsAPI stockée: ${uploadResponse.url}`);
      return uploadResponse.url;
    } catch (error) {
      // If upload fails, return original URL as fallback
      this.logger.warn(`Impossible de stocker l'image NewsAPI: ${newsApiUrl}`);
      return newsApiUrl;
    }
  }

  /**
   * Validate image file before upload
   */
  validateImageFile(file: Express.Multer.File): string | null {
    const maxSize = 5 * 1024 * 1024; // 5MB
    const allowedMimes = [
      'image/jpeg',
      'image/png',
      'image/webp',
      'image/gif',
    ];

    if (!file) {
      return 'Aucun fichier fourni';
    }

    if (file.size > maxSize) {
      return 'Le fichier est trop volumineux (max 5MB)';
    }

    if (!allowedMimes.includes(file.mimetype)) {
      return 'Format de fichier non supporté. Utilisez JPG, PNG, WebP ou GIF.';
    }

    return null;
  }
}
