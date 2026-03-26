import {
  BadRequestException,
  Injectable,
  Logger,
  InternalServerErrorException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import FormData from 'form-data';
import * as fs from 'fs';
import * as crypto from 'crypto';

interface UploadResponse {
  url: string;
  publicId: string;
  width?: number;
  height?: number;
}

@Injectable()
export class UploadService {
  private readonly logger = new Logger(UploadService.name);

  constructor(private readonly configService: ConfigService) {}

  async uploadImage(
    file: Express.Multer.File,
  ): Promise<{ url: string; publicId: string }> {
    if (!file || !file.buffer) {
      throw new BadRequestException('Aucun fichier reçu ou buffer vide');
    }

    const formData = new FormData();
    formData.append('file', file.buffer, {
      filename: file.originalname,
      contentType: file.mimetype,
    });
    formData.append('upload_preset', 'agora_articles');
    formData.append('folder', 'agora/articles');

    const cloudName =
      this.configService.get('CLOUDINARY_CLOUD_NAME') ||
      process.env.CLOUDINARY_CLOUD_NAME;
    if (!cloudName) {
      throw new InternalServerErrorException('CLOUDINARY_CLOUD_NAME manquant');
    }

    try {
      const response = await axios.post(
        `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
        formData,
        {
          headers: {
            ...formData.getHeaders(),
          },
        },
      );

      return {
        url: response.data.secure_url,
        publicId: response.data.public_id,
      };
    } catch (err: any) {
      const message = err?.response?.data?.error?.message ?? err.message;
      this.logger.error(`Cloudinary Error: ${message}`);
      throw new InternalServerErrorException(`Cloudinary: ${message}`);
    }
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

    const cloudName =
      this.configService.get('CLOUDINARY_CLOUD_NAME') ||
      process.env.CLOUDINARY_CLOUD_NAME;
    if (!cloudName) {
      throw new InternalServerErrorException('CLOUDINARY_CLOUD_NAME manquant');
    }

    try {
      const formData = new FormData();
      // file.path is the local path after multer saved it (if correctly configured)
      formData.append('file', fs.createReadStream(file.path));
      formData.append('upload_preset', 'agora_articles');
      formData.append('folder', `agora/${folder}`);

      const response = await axios.post(
        `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
        formData,
        { headers: formData.getHeaders() },
      );

      // Delete temporary file
      if (fs.existsSync(file.path)) {
        fs.unlinkSync(file.path);
      }

      return {
        url: response.data.secure_url,
        publicId: response.data.public_id,
        width: response.data.width,
        height: response.data.height,
      };
    } catch (error: any) {
      // Clean up temp file on error
      if (file.path && fs.existsSync(file.path)) {
        fs.unlinkSync(file.path);
      }

      const message = error?.response?.data?.error?.message ?? error.message;
      this.logger.error('Upload failed with detail:', message);
      throw new BadRequestException(`Cloudinary: ${message}`);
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

    const cloudName =
      this.configService.get('CLOUDINARY_CLOUD_NAME') ||
      process.env.CLOUDINARY_CLOUD_NAME;
    if (!cloudName) {
      throw new InternalServerErrorException('CLOUDINARY_CLOUD_NAME manquant');
    }

    try {
      const formData = new FormData();
      formData.append('file', imageUrl);
      formData.append('upload_preset', 'agora_articles');
      formData.append('folder', `agora/${folder}`);

      const response = await axios.post(
        `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
        formData,
        { headers: formData.getHeaders() },
      );

      return {
        url: response.data.secure_url,
        publicId: response.data.public_id,
        width: response.data.width,
        height: response.data.height,
      };
    } catch (error: any) {
      const message = error?.response?.data?.error?.message ?? error.message;
      this.logger.error('URL upload failed:', message);
      throw new BadRequestException(`Cloudinary: ${message}`);
    }
  }

  /**
   * Delete image from Cloudinary using signed deletion API
   * Uses HMAC-SHA1 signature for authentication
   */
  async deleteImage(publicId: string): Promise<void> {
    if (!publicId) {
      throw new BadRequestException('Public ID manquant');
    }

    const cloudName =
      this.configService.get('CLOUDINARY_CLOUD_NAME') ||
      process.env.CLOUDINARY_CLOUD_NAME;
    const apiKey =
      this.configService.get('CLOUDINARY_API_KEY') ||
      process.env.CLOUDINARY_API_KEY;
    const apiSecret =
      this.configService.get('CLOUDINARY_API_SECRET') ||
      process.env.CLOUDINARY_API_SECRET;

    if (!cloudName || !apiKey || !apiSecret) {
      this.logger.error(
        'Configuration Cloudinary incomplète pour la suppression',
      );
      throw new InternalServerErrorException(
        'Configuration Cloudinary incomplète',
      );
    }

    // Generate timestamp
    const timestamp = Math.floor(Date.now() / 1000);

    // Generate signature (HMAC-SHA1)
    const signatureString = `public_id=${publicId}&timestamp=${timestamp}${apiSecret}`;
    const signature = crypto
      .createHmac('sha1', apiSecret)
      .update(signatureString)
      .digest('hex');

    try {
      const formData = new FormData();
      formData.append('public_id', publicId);
      formData.append('timestamp', timestamp.toString());
      formData.append('api_key', apiKey);
      formData.append('signature', signature);

      const response = await axios.post(
        `https://api.cloudinary.com/v1_1/${cloudName}/image/destroy`,
        formData,
        {
          headers: {
            ...formData.getHeaders(),
          },
        },
      );

      if (response.data.result === 'ok') {
        this.logger.log(`Image supprimée avec succès: ${publicId}`);
      } else {
        this.logger.warn(`Échec de suppression de l'image: ${response.data}`);
      }
    } catch (err: any) {
      const message = err?.response?.data?.error?.message ?? err.message;
      this.logger.error(`Cloudinary Delete Error: ${message}`);
      // Don't throw - log but don't block the main flow
    }
  }

  /**
   * Download and persist NewsAPI images to Cloudinary
   */
  async downloadAndStoreNewsApiImage(newsApiUrl: string): Promise<string> {
    try {
      const uploadResponse = await this.uploadFromUrl(newsApiUrl, 'articles');
      this.logger.log(`Image NewsAPI stockée: ${uploadResponse.url}`);
      return uploadResponse.url;
    } catch (error) {
      this.logger.warn(`Impossible de stocker l'image NewsAPI: ${newsApiUrl}`);
      return newsApiUrl;
    }
  }

  /**
   * Validate image file before upload
   */
  validateImageFile(file: Express.Multer.File): string | null {
    const maxSize = 5 * 1024 * 1024; // 5MB
    const allowedMimes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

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
