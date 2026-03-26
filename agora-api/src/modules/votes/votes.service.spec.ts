import { Test, TestingModule } from '@nestjs/testing';
import { VotesService } from './votes.service';
import { db } from '../../db';
import { votes } from '../../db/schema';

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

  // Mock the db module
  const mockDb = {
    select: jest.fn().mockReturnThis(),
    from: jest.fn().mockReturnThis(),
    where: jest.fn().mockResolvedValue([]),
    insert: jest.fn().mockReturnThis(),
    values: jest.fn().mockReturnThis(),
    returning: jest.fn().mockResolvedValue([mockVote]),
    update: jest.fn().mockReturnThis(),
    set: jest.fn().mockReturnThis(),
    delete: jest.fn().mockReturnThis(),
  };

  beforeEach(async () => {
    // Replace db with mock
    Object.assign(db, mockDb);

    const module: TestingModule = await Test.createTestingModule({
      providers: [VotesService],
    }).compile();

    service = module.get<VotesService>(VotesService);
  });

  describe('findByTarget', () => {
    it('should return votes for a target', async () => {
      mockDb.where = jest.fn().mockResolvedValue([mockVote]);

      const result = await service.findByTarget(100, 'article');
      expect(result).toEqual([mockVote]);
    });

    it('should return empty array if no votes', async () => {
      mockDb.where = jest.fn().mockResolvedValue([]);

      const result = await service.findByTarget(999, 'article');
      expect(result).toEqual([]);
    });
  });

  describe('create', () => {
    it('should create a new vote', async () => {
      mockDb.where = jest.fn().mockResolvedValue([]); // No existing vote
      mockDb.insert = jest.fn().mockReturnThis();
      mockDb.values = jest.fn().mockReturnThis();
      mockDb.returning = jest.fn().mockResolvedValue([mockVote]);

      const result = await service.create(
        { targetId: 100, targetType: 'article', voteType: 'up' as any },
        1,
      );
      expect(result).toEqual(mockVote);
    });

    it('should update existing vote if user already voted', async () => {
      mockDb.where = jest.fn().mockResolvedValue([mockVote]); // Existing vote
      mockDb.update = jest.fn().mockReturnThis();
      mockDb.set = jest.fn().mockReturnThis();
      mockDb.where = jest.fn().mockReturnThis();
      mockDb.returning = jest
        .fn()
        .mockResolvedValue([{ ...mockVote, voteType: 'down' }]);

      const result = await service.create(
        { targetId: 100, targetType: 'article', voteType: 'down' as any },
        1,
      );
      expect(result.voteType).toBe('down');
    });
  });

  describe('remove', () => {
    it('should remove a vote', async () => {
      mockDb.delete = jest.fn().mockReturnThis();
      mockDb.where = jest.fn().mockReturnThis();
      mockDb.returning = jest.fn().mockResolvedValue([mockVote]);

      const result = await service.remove(1, 100, 'article');
      expect(result).toEqual(mockVote);
    });
  });
});
