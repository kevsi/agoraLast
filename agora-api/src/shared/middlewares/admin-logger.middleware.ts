import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

@Injectable()
export class AdminLoggerMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    // Only log /admin routes
    if (req.path.startsWith('/admin')) {
      const timestamp = new Date().toISOString();
      const adminId = (req as any).user?.id || 'anonymous';
      const method = req.method;
      const url = req.url;
      const ip =
        req.ip ||
        (req.headers['x-forwarded-for'] as string)?.split(',')[0] ||
        'unknown';
      const userAgent = req.headers['user-agent'] || 'unknown';

      console.log(
        `[ADMIN] ${timestamp} | Admin: ${adminId} | ${method} ${url} | IP: ${ip} | UA: ${userAgent.substring(0, 50)}`,
      );
    }
    next();
  }
}
