import { IsNumber, IsEnum, IsString } from 'class-validator';

export enum VoteType {
  UP = 'up',
  DOWN = 'down',
}

export class CreateVoteDto {
  @IsNumber()
  targetId: number;

  @IsString()
  targetType: string;

  @IsEnum(VoteType)
  voteType: VoteType;
}
