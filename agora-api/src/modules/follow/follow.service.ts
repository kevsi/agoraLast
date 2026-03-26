import { Injectable } from '@nestjs/common';
import { db } from '../../db';
import { followers } from '../../db/schema/followers.schema';

@Injectable()
export class FollowService {
  async follow(followerId: number, followingId: number) {
    // ...insert follower record...
  }

  async unfollow(followerId: number, followingId: number) {
    // ...delete follower record...
  }

  async getFollowers(userId: number) {
    // ...fetch followers...
  }

  async getFollowing(userId: number) {
    // ...fetch following...
  }
}
