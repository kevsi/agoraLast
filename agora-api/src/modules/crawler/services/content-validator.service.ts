import { Injectable, Logger } from '@nestjs/common';
import sanitizeHtml from 'sanitize-html';

export interface ValidationResult {
  isValid: boolean;
  title?: string;
  content?: string;
  excerpt?: string;
  error?: string;
}

@Injectable()
export class ContentValidatorService {
  private readonly logger = new Logger(ContentValidatorService.name);

  private readonly sanitizeOptions: sanitizeHtml.IOptions = {
    allowedTags: sanitizeHtml.defaults.allowedTags.concat([
      'img',
      'video',
      'source',
      'track',
      'figure',
      'figcaption',
      'iframe',
      'blockquote',
      'cite',
      'table',
      'thead',
      'tbody',
      'tr',
      'th',
      'td',
    ]),
    allowedAttributes: {
      ...sanitizeHtml.defaults.allowedAttributes,
      iframe: [
        'src',
        'width',
        'height',
        'frameborder',
        'allow',
        'allowfullscreen',
      ],
      img: ['src', 'alt', 'title', 'width', 'height', 'loading'],
      video: [
        'src',
        'poster',
        'controls',
        'width',
        'height',
        'loop',
        'muted',
        'autoplay',
      ],
      source: ['src', 'type'],
      a: ['href', 'title', 'target', 'rel'],
    },
    allowedSchemes: ['http', 'https', 'mailto', 'tel'],
    transformTags: {
      a: (tagName, attribs) => {
        if (attribs.href?.startsWith('http')) {
          return {
            tagName: 'a',
            attribs: {
              href: attribs.href,
              target: '_blank',
              rel: 'noopener noreferrer',
            },
          };
        }
        return { tagName, attribs };
      },
    },
  };

  /**
   * Validate and clean content
   */
  validate(rawContent: string | null, title?: string | null): ValidationResult {
    try {
      if (!rawContent || rawContent.trim().length === 0) {
        return { isValid: false, error: 'Empty content' };
      }

      // Clean HTML content
      const cleanContent = sanitizeHtml(rawContent, this.sanitizeOptions);

      // Generate excerpt if not provided
      const excerpt = this.generateExcerpt(cleanContent);

      return {
        isValid: true,
        title: title || undefined,
        content: cleanContent,
        excerpt,
      };
    } catch (error) {
      this.logger.error(`Content validation failed: ${error}`);
      return { isValid: false, error: String(error) };
    }
  }

  /**
   * Generate excerpt from content
   */
  generateExcerpt(content: string, maxLength = 200): string {
    // Strip HTML tags
    const text = content
      .replace(/<[^>]*>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    if (text.length <= maxLength) {
      return text;
    }

    // Find last space before maxLength
    const truncated = text.substring(0, maxLength);
    const lastSpace = truncated.lastIndexOf(' ');

    return (
      (lastSpace > 0 ? truncated.substring(0, lastSpace) : truncated) + '...'
    );
  }

  /**
   * Validate title
   */
  validateTitle(title: string | null | undefined): boolean {
    if (!title || title.trim().length < 3) {
      return false;
    }
    // Check for spam patterns
    const spamPatterns = [
      /^[0-9]+$/, // Only numbers
      /^(click here|buy now|free|money)/i,
      /(.)\1{10,}/, // Repeated characters
    ];

    return !spamPatterns.some((pattern) => pattern.test(title));
  }

  /**
   * Validate image URL
   */
  validateImageUrl(url: string | null): boolean {
    if (!url) return false;

    // Check for valid image extensions or services
    const validPatterns = [
      /\.(jpg|jpeg|png|gif|webp|svg)(\?.*)?$/i,
      /^https:\/\/images\./i,
      /^https:\/\/cdn\./i,
      /^https:\/\/media\./i,
      /cloudinary/,
      /imgur/,
    ];

    return validPatterns.some((pattern) => pattern.test(url));
  }
}
