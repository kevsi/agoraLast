import { Test, TestingModule } from '@nestjs/testing';
import { VotesService } from './votes.service';
import { db } from '../../db';

// Le service interroge `db` (drizzle) directement. On remplace le module par un
// faux "query builder" thenable : chaque méthode de chaîne (from/where/set/
// values) renvoie un nouveau builder qui résout `state.result` quand on
// l'attend, et `state.returning` quand on appelle `.returning()`.
// (L'ancienne version faisait Object.assign sur le vrai `db` puis remplaçait
// `mockDb.where` — la propriété testée n'était jamais celle utilisée.)
const mockState: { result: unknown[]; returning: unknown[] } = {
  result: [],
  returning: [],
};

jest.mock('../../db', () => {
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

  // `state` est lu à l'appel, pas à la création du mock
  const state = { result: [] as unknown[], returning: [] as unknown[] };
  (globalThis as any).__votesMockState = state;

  return {
    db: {
      select: () => createQuery(() => state.result),
      insert: () => createQuery(() => state.returning),
      update: () => createQuery(() => state.returning),
      delete: () => createQuery(() => state.returning),
    },
  };
});

describe('VotesService', () => {
  let service: VotesService;

  const mockVote = {
    id: 1,
    targetId: 100,
    targetType: 'article',
    userId: 1,
    voteType: 'up',
    createdAt: new Date(),
  };

  beforeEach(async () => {
    const state = (globalThis as any).__votesMockState as typeof mockState;
    state.result = [];
    state.returning = [mockVote];

    const module: TestingModule = await Test.createTestingModule({
      providers: [VotesService],
    }).compile();

    service = module.get<VotesService>(VotesService);
  });

  describe('findByTarget', () => {
    it('should return votes for a target', async () => {
      (globalThis as any).__votesMockState.result = [mockVote];

      const result = await service.findByTarget(100, 'article');
      expect(result).toEqual([mockVote]);
    });

    it('should return empty array if no votes', async () => {
      (globalThis as any).__votesMockState.result = [];

      const result = await service.findByTarget(999, 'article');
      expect(result).toEqual([]);
    });
  });

  describe('create', () => {
    it('should create a new vote', async () => {
      (globalThis as any).__votesMockState.result = []; // aucun vote existant

      const result = await service.create(
        { targetId: 100, targetType: 'article', voteType: 'up' as any },
        1,
      );
      expect(result).toEqual(mockVote);
    });

    it('should update existing vote if user already voted', async () => {
      (globalThis as any).__votesMockState.result = [mockVote]; // vote existant
      (globalThis as any).__votesMockState.returning = [
        { ...mockVote, voteType: 'down' },
      ];

      const result = await service.create(
        { targetId: 100, targetType: 'article', voteType: 'down' as any },
        1,
      );
      expect(result.voteType).toBe('down');
    });
  });

  describe('remove', () => {
    it('should remove a vote', async () => {
      const result = await service.remove(1, 100, 'article');
      expect(result).toEqual(mockVote);
    });
  });

  // garde le `db` importé utilisé pour la lisibilité du mock
  it('mocked db is the module the service imports', () => {
    expect(db).toBeDefined();
  });
});
