import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { ArticlesService } from './articles.service';
import { UploadService } from '../upload/upload.service';
import { AvisService } from '../avis/avis.service';
import { SummaryService } from '../gemini/summary.service';
import { FactCheckService } from '../gemini/factcheck.service';

// `db` est un module statique importé par le service : un jest.doMock placé
// dans beforeEach arrivait trop tard (le service était déjà chargé et parlait
// au vrai Postgres). On le remplace au chargement du module, en gardant le
// `schema` réel (drizzle a besoin des vraies colonnes pour `eq()`).
jest.mock('../../db', () => {
  const actual = jest.requireActual('../../db');
  const createQuery = (getRows: () => unknown[]) => {
    const query: Record<string, unknown> = {};
    const chain = () => createQuery(getRows);
    query.from = chain;
    query.where = chain;
    query.set = chain;
    query.values = chain;
    query.orderBy = chain;
    query.limit = chain;
    query.offset = chain;
    query.returning = () => createQuery(getRows);
    query.then = (
      resolve: (v: unknown) => unknown,
      reject: (e: unknown) => unknown,
    ) => Promise.resolve(getRows()).then(resolve, reject);
    query.catch = (reject: (e: unknown) => unknown) =>
      Promise.resolve(getRows()).catch(reject);
    return query;
  };

  const state = { result: [] as unknown[], returning: [] as unknown[] };
  (globalThis as any).__articlesMockState = state;

  return {
    ...actual,
    db: {
      select: () => createQuery(() => state.result),
      insert: () => createQuery(() => state.returning),
      update: () => createQuery(() => state.returning),
      delete: () => createQuery(() => state.returning),
    },
  };
});

// Le service crée un client Redis pour invalider le cache « trending ».
jest.mock('../../config/redis.config', () => ({
  createRedisClient: () => ({
    del: jest.fn().mockResolvedValue(1),
    get: jest.fn().mockResolvedValue(null),
    setex: jest.fn().mockResolvedValue(undefined),
  }),
}));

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

  const state = () =>
    (globalThis as any).__articlesMockState as {
      result: unknown[];
      returning: unknown[];
    };

  beforeEach(async () => {
    state().result = [mockArticle];
    state().returning = [mockArticle];

    uploadService = {
      uploadImage: jest.fn().mockResolvedValue({
        url: 'http://example.com/image.jpg',
        publicId: 'abc123',
      }),
      deleteImage: jest.fn().mockResolvedValue(undefined),
    };

    avisService = {
      getResults: jest.fn().mockResolvedValue({ yes: 10, no: 5 }),
      createDefaultChoices: jest.fn().mockResolvedValue(undefined),
    };

    summaryService = {
      generateSummary: jest.fn().mockResolvedValue(null),
    };

    factCheckService = {
      analyzeReliability: jest.fn().mockResolvedValue(null),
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
      state().result = [];

      await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
    });

    it('should return article if found', async () => {
      state().result = [mockArticle];

      const result = await service.findOne(1);
      expect(result).toEqual(mockArticle);
    });
  });

  describe('findBySlug', () => {
    it('should return article by slug', async () => {
      state().result = [mockArticle];

      const result = await service.findBySlug('test-article');
      expect(result).toEqual(mockArticle);
    });

    it('should throw NotFoundException when the slug is unknown', async () => {
      state().result = [];

      await expect(service.findBySlug('inconnu')).rejects.toThrow(
        NotFoundException,
      );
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
      state().result = [mockArticle];
      state().returning = [{ ...mockArticle, title: 'Updated Title' }];

      const result = await service.update(1, { title: 'Updated Title' });

      expect(result.title).toBe('Updated Title');
    });
  });

  describe('remove', () => {
    it('should delete an article', async () => {
      state().result = [mockArticle];

      const result = await service.remove(1);
      expect(result).toHaveProperty('message');
    });
  });
});
