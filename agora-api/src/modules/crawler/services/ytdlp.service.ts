import { Injectable, Logger } from '@nestjs/common';
import { execFile } from 'child_process';
import { promisify } from 'util';

const execFileAsync = promisify(execFile);

// Chemin vers yt-dlp (utilise Python module)
export interface VideoMetadata {
  id: string;
  title: string;
  description?: string;
  duration?: number;
  thumbnail?: string;
  uploadDate?: string;
  uploader?: string;
  viewCount?: number;
  likeCount?: number;
  webpageUrl?: string;
  thumbnailUrl?: string;
}

@Injectable()
export class YtdlpService {
  private readonly logger = new Logger(YtdlpService.name);

  /**
   * Extrait les métadonnées d'une vidéo YouTube/Dailymotion/etc.
   */
  async getVideoMetadata(url: string): Promise<VideoMetadata | null> {
    try {
      // execFile sans shell : l'url vient du contenu crawlé (données non
      // fiables) — l'interpolation dans une commande shell permettait une
      // injection (audit du 2026-12-12).
      const { stdout } = await execFileAsync('python', [
        '-m',
        'yt_dlp',
        '--dump-json',
        '--no-download',
        url,
      ]);
      const data = JSON.parse(stdout);

      return {
        id: data.id,
        title: data.title,
        description: data.description,
        duration: data.duration,
        thumbnail: data.thumbnail,
        uploadDate: data.upload_date,
        uploader: data.uploader,
        viewCount: data.view_count,
        likeCount: data.like_count,
        webpageUrl: data.webpage_url,
        thumbnailUrl: data.thumbnail,
      };
    } catch (error) {
      this.logger.warn(
        `Impossible d'extraire les métadonnées de ${url}: ${error.message}`,
      );
      return null;
    }
  }

  /**
   * Extrait l'ID de la vidéo depuis une URL YouTube
   */
  extractYoutubeId(url: string): string | null {
    const patterns = [
      /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
      /youtube\.com\/watch\?.*v=([a-zA-Z0-9_-]{11})/,
    ];

    for (const pattern of patterns) {
      const match = url.match(pattern);
      if (match) return match[1];
    }
    return null;
  }

  /**
   * Extrait l'ID de la vidéo depuis une URL Dailymotion
   */
  extractDailymotionId(url: string): string | null {
    const patterns = [
      /dailymotion\.com\/video\/([a-zA-Z0-9]+)/,
      /dai\.ly\/([a-zA-Z0-9]+)/,
    ];

    for (const pattern of patterns) {
      const match = url.match(pattern);
      if (match) return match[1];
    }
    return null;
  }

  /**
   * Génère un thumbnail YouTube de haute qualité
   */
  getHighQualityThumbnail(
    videoId: string,
    platform: 'youtube' | 'dailymotion',
  ): string {
    if (platform === 'youtube') {
      // Essayer maxresdefault, puis hqdefault, puis mqdefault
      return `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`;
    } else if (platform === 'dailymotion') {
      return `https://www.dailymotion.com/thumbnail/video/${videoId}`;
    }
    return '';
  }

  /**
   * Détermine la plateforme et extrait l'ID
   */
  parseVideoUrl(url: string): {
    platform: 'youtube' | 'dailymotion' | 'unknown';
    id: string | null;
  } {
    if (url.includes('youtube.com') || url.includes('youtu.be')) {
      return { platform: 'youtube', id: this.extractYoutubeId(url) };
    } else if (url.includes('dailymotion.com') || url.includes('dai.ly')) {
      return { platform: 'dailymotion', id: this.extractDailymotionId(url) };
    }
    return { platform: 'unknown', id: null };
  }

  /**
   * Améliore les données vidéo avec yt-dlp
   */
  async enhanceVideoData(videoUrl: string, currentData: any) {
    const { platform, id } = this.parseVideoUrl(videoUrl);

    if (!id || platform === 'unknown') {
      return currentData;
    }

    try {
      const metadata = await this.getVideoMetadata(videoUrl);

      if (!metadata) {
        return currentData;
      }

      return {
        ...currentData,
        title: metadata.title || currentData.title,
        thumbnail:
          metadata.thumbnailUrl || this.getHighQualityThumbnail(id, platform),
        duration: metadata.duration,
        uploader: metadata.uploader,
        viewCount: metadata.viewCount,
        uploadDate: metadata.uploadDate,
        // Ajouter des métadonnées enrichies
        enrichedMetadata: {
          description: metadata.description,
          likeCount: metadata.likeCount,
          webpageUrl: metadata.webpageUrl,
        },
      };
    } catch (error) {
      this.logger.warn(
        `Erreur lors de l'enrichissement vidéo: ${error.message}`,
      );
      return currentData;
    }
  }
}
