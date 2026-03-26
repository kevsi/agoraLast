import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import { ArticlesService } from './articles.service';
import { UploadService } from '../upload/upload.service';
import { AvisService } from '../avis/avis.service';
import { SummaryService } from '../gemini/summary.service';
import { FactCheckService } from '../gemini/factcheck.service';

describe('ArticlesService', () => {
  let service: ArticlesService;
  let uploadService: Partial<UploadService>;
  let avisService: Partial<AvisService>;
  let summaryService: Partial<SummaryService>;
  let factCheckService: Partial<FactCheckService>;

  const mockArticle = {
    id: 1,
    title: 'Test Article',
    slug: 'test-article',
    content: '<p>Test content</p>',
    excerpt: 'Test excerpt',
    zone: 'pulse',
    authorId: 1,
    status: 'published',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockDb = {
    select: jest.fn().mockReturnThis(),
    from: jest.fn().mockReturnThis(),
    where: jest.fn().mockReturnThis(),
    orderBy: jest.fn().mockReturnThis(),
    limit: jest.fn().mockReturnThis(),
    offset: jest.fn().mockReturnThis(),
    insert: jest.fn().mockReturnThis(),
    values: jest.fn().mockReturnThis(),
    returning: jest.fn().mockResolvedValue([mockArticle]),
    update: jest.fn().mockReturnThis(),
    set: jest.fn().mockReturnThis(),
    delete: jest.fn().mockReturnThis(),
  };

  const mockRedis = {
    get: jest.fn(),
    setex: jest.fn(),
    del: jest.fn(),
  };

  beforeEach(async () => {
    // Mock db module
    jest.doMock('../../db', () => ({
      db: mockDb,
      schema: {
        articles: {
          id: {},
          title: {},
          slug: {},
          content: {},
          excerpt: {},
          zone: {},
          authorId: {},
          status: {},
          createdAt: {},
          updatedAt: {},
        },
      },
    }));

    uploadService = {
      uploadImage: jest.fn().mockResolvedValue({
        url: 'http://example.com/image.jpg',
        publicId: 'abc123',
      }),
      deleteImage: jest.fn().mockResolvedValue(undefined),
    };

    avisService = {
      getResults: jest.fn().mockResolvedValue({ yes: 10, no: 5 }),
    };

    summaryService = {
      generateSummary: jest.fn().mockResolvedValue('This is a summary'),
    };

    factCheckService = {
      analyzeReliability: jest
        .fn()
        .mockResolvedValue({ isFact: true, confidence: 0.9 }),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ArticlesService,
        { provide: UploadService, useValue: uploadService },
        { provide: AvisService, useValue: avisService },
        { provide: SummaryService, useValue: summaryService },
        { provide: FactCheckService, useValue: factCheckService },
      ],
    }).compile();

    service = module.get<ArticlesService>(ArticlesService);
  });

  describe('findOne', () => {
    it('should throw NotFoundException if article not found', async () => {
      mockDb.where = jest.fn().mockReturnValue({
        limit: jest.fn().mockResolvedValue([]),
      });

      await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
    });

    it('should return article if found', async () => {
      mockDb.where = jest.fn().mockReturnValue({
        limit: jest.fn().mockResolvedValue([mockArticle]),
      });

      const result = await service.findOne(1);
      expect(result).toEqual(mockArticle);
    });
  });

  describe('findBySlug', () => {
    it('should return article by slug', async () => {
      mockDb.where = jest.fn().mockReturnValue({
        limit: jest.fn().mockResolvedValue([mockArticle]),
      });

      const result = await service.findBySlug('test-article');
      expect(result).toEqual(mockArticle);
    });
  });

  describe('create', () => {
    it('should create an article', async () => {
      const createDto = {
        title: 'New Article',
        content: '<p>New content</p>',
        zone: 'pulse' as any,
      };

      const result = await service.create(createDto, 1);
      expect(result).toEqual(mockArticle);
    });
  });

  describe('update', () => {
    it('should update an article', async () => {
      mockDb.where = jest.fn().mockReturnValue({
        limit: jest.fn().mockResolvedValue([mockArticle]),
      });

      const updateDto = {
        title: 'Updated Title',
      };

      const result = await service.update(1, updateDto);
      expect(result).toEqual(mockArticle);
    });
  });

  describe('remove', () => {
    it('should delete an article', async () => {
      mockDb.where = jest.fn().mockReturnValue({
        limit: jest.fn().mockResolvedValue([mockArticle]),
      });

      mockDb.delete = jest.fn().mockReturnValue({
        where: jest.fn().mockReturnValue({
          returning: jest.fn().mockResolvedValue([mockArticle]),
        }),
      });

      const result = await service.remove(1);
      expect(result).toHaveProperty('message');
    });
  });
});
