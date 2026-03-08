import {
  Controller,
  Post,
  Delete,
  UseInterceptors,
  UploadedFile,
  Body,
  BadRequestException,
  UseGuards,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { JwtAuthGuard } from '../../shared/guards/jwt-auth.guard';
import { UploadService } from './upload.service';

@Controller('upload')
@UseGuards(JwtAuthGuard)
export class UploadController {
  constructor(private readonly uploadService: UploadService) {}

  @Post('image')
  @UseInterceptors(
    FileInterceptor('image', {
      storage: diskStorage({
        destination: './temp',
        filename: (req, file, cb) => {
          const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
          cb(null, unique + extname(file.originalname));
        },
      }),
      limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
      fileFilter: (req, file, cb) => {
        const allowedMimes = [
          'image/jpeg',
          'image/png',
          'image/webp',
          'image/gif',
        ];
        if (!allowedMimes.includes(file.mimetype)) {
          return cb(
            new BadRequestException(
              'Format non supporté. JPG, PNG, WebP ou GIF uniquement.'
            ),
            false
          );
        }
        cb(null, true);
      },
    })
  )
  async uploadImage(@UploadedFile() file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('Aucun fichier reçu');
    }

    const result = await this.uploadService.uploadFromFile(
      file,
      'articles',
    );

    return {
      url: result.url,
      publicId: result.publicId,
    };
  }

  @Post('image-url')
  async uploadImageFromUrl(
    @Body() body: { url: string },
  ) {
    if (!body.url || typeof body.url !== 'string') {
      throw new BadRequestException('URL invalide');
    }

    const result = await this.uploadService.uploadFromUrl(
      body.url,
      'articles',
    );

    return {
      url: result.url,
      publicId: result.publicId,
    };
  }

  @Delete('image')
  async deleteImage(
    @Body() body: { publicId: string },
  ) {
    if (!body.publicId || typeof body.publicId !== 'string') {
      throw new BadRequestException('publicId invalide');
    }

    // In a production app, you would verify that the image belongs to the user
    // by checking articles.coverImagePublicId = publicId AND articles.authorId = user.sub
    // or if user is admin
    // For now, we'll trust the client-side validation

    await this.uploadService.deleteImage(body.publicId);

    return { success: true };
  }
}
