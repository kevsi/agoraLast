import { Controller, Post, Delete, Get, Param, Body } from '@nestjs/common';
import { FollowService } from './follow.service';

@Controller('follow')
export class FollowController {
  constructor(private readonly followService: FollowService) {}

  @Post()
  follow(@Body() body: { followerId: number; followingId: number }) {
    return this.followService.follow(body.followerId, body.followingId);
  }

  @Delete()
  unfollow(@Body() body: { followerId: number; followingId: number }) {
    return this.followService.unfollow(body.followerId, body.followingId);
  }

  @Get('followers/:userId')
  getFollowers(@Param('userId') userId: number) {
    return this.followService.getFollowers(userId);
  }

  @Get('following/:userId')
  getFollowing(@Param('userId') userId: number) {
    return this.followService.getFollowing(userId);
  }
}
