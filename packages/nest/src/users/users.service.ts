import { Injectable, Inject, HttpException, HttpStatus, } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { USER_REPOSITORY } from 'src/utils/constants';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';

@Injectable()
export class UsersService {

  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: Repository<User>
  ) {}

  async findOne(id: number) {
    const u = await this.userRepository.findOne({
      where: { id }
    })
    return u
  }

  async findOneByDto(user: UpdateUserDto) {
    const u = await this.userRepository.findOne({
      where: { ...user }
    })
    return u
  }

  async create(createUserDto: CreateUserDto) {
    const user = await this.findOneByDto(createUserDto)
    if (!user) {
      throw new HttpException('the user already exists', HttpStatus.BAD_REQUEST)
    }
    const u = this.userRepository.create(createUserDto)
    const res = await this.userRepository.save(u)
    return res
  }

  async updateFreshTokenHash(userDto: Partial<CreateUserDto & {id: number}>) {
    const { freshtokenhash, ...rest } = userDto
    const res = await this.userRepository.update(
      { ...rest }, {freshtokenhash}
    )
    return res;
  }




  // findAll() {
  //   return `This action returns all users`;
  // }

  // remove(id: number) {
  //   return `This action removes a #${id} user`;
  // }
}
