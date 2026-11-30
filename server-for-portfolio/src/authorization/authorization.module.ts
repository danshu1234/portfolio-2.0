import { Module } from '@nestjs/common';
import { AuthorizationService } from './authorization.service';
import { AuthorizationController } from './authorization.controller';
import { MongooseModule } from '@nestjs/mongoose';
import { User, UserSchema } from 'src/UserSchema';
import { Code, CodeSchema } from 'src/CodeSchema';
import { EnterCode, EnterCodeSchema } from 'src/EnterCodeSchema';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { GoogleStrategy } from 'src/google.strategy';
import { TestingUser, TestingUserSchema } from 'src/TestingUserSchema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: Code.name, schema: CodeSchema },
      { name: EnterCode.name, schema: EnterCodeSchema },
      { name: TestingUser.name, schema: TestingUserSchema },
    ]),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_SECRET'),
        signOptions: { 
            expiresIn: configService.get<string>('JWT_EXPIRES_IN', '1h') as any 
        },
      }),
      inject: [ConfigService],
    }),
  ],
  controllers: [AuthorizationController],
  providers: [AuthorizationService, GoogleStrategy],
})
export class AuthorizationModule {}
