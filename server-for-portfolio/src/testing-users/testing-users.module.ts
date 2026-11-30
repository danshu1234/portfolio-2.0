import { Module } from '@nestjs/common';
import { TestingUsersController } from './testing-users.controller';
import { TestingUsersService } from './testing-users.service';
import { MongooseModule } from '@nestjs/mongoose';
import { NewTestingUserSchema, NewTestingUser } from 'src/NewTestingUserShema';
import { UsersModule } from 'src/user.module';

@Module({
  imports: [MongooseModule.forFeature([{name: NewTestingUser.name, schema: NewTestingUserSchema}]), UsersModule],
  providers: [TestingUsersService],
  controllers: [TestingUsersController],
})
export class TestingUsersModule {}