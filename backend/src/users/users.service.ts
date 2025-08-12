import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  /**
   * 创建新用户
   */
  async create(createUserDto: CreateUserDto): Promise<User> {
    const user = this.userRepository.create(createUserDto);
    return await this.userRepository.save(user);
  }

  /**
   * 根据openid查找用户
   */
  async findByOpenid(openid: string): Promise<User | null> {
    return await this.userRepository.findOne({
      where: { openid, isActive: true },
    });
  }

  /**
   * 根据ID查找用户
   */
  async findById(id: string): Promise<User> {
    const user = await this.userRepository.findOne({
      where: { id, isActive: true },
    });

    if (!user) {
      throw new NotFoundException('用户不存在');
    }

    return user;
  }

  /**
   * 更新用户最后登录时间
   */
  async updateLastLogin(id: string): Promise<void> {
    await this.userRepository.update(id, {
      lastLoginAt: new Date(),
    });
  }

  /**
   * 更新用户信息
   */
  async update(id: string, updateData: Partial<CreateUserDto>): Promise<User> {
    await this.userRepository.update(id, updateData);
    return await this.findById(id);
  }

  /**
   * 根据openid查找或创建用户
   */
  async findOrCreate(createUserDto: CreateUserDto): Promise<User> {
    let user = await this.findByOpenid(createUserDto.openid);
    
    if (!user) {
      user = await this.create(createUserDto);
    } else {
      // 更新用户信息（如果有新的昵称或头像）
      if (createUserDto.nickname || createUserDto.avatarUrl) {
        user = await this.update(user.id, {
          nickname: createUserDto.nickname || user.nickname,
          avatarUrl: createUserDto.avatarUrl || user.avatarUrl,
        });
      }
      // 更新最后登录时间
      await this.updateLastLogin(user.id);
    }

    return user;
  }
}
