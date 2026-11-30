import { Module, forwardRef } from '@nestjs/common';
import { UsersServiceService } from './users-service/users-service.service';
import { UsersControllerController } from './users-controller/users-controller.controller';
import { User, UserSchema } from './UserSchema';
import { Code, CodeSchema } from './CodeSchema';
import { EnterCode, EnterCodeSchema } from './EnterCodeSchema';
import { MongooseModule } from '@nestjs/mongoose';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config'; 
import { PassportModule } from '@nestjs/passport';
import { BullModule } from '@nestjs/bull';
import { PhotoHigh, PhotoHighSchema } from './PhotoHighSchema';

@Module({
    providers: [UsersServiceService],
    controllers: [UsersControllerController],
    imports: [
        ConfigModule.forRoot({
            isGlobal: true, 
            envFilePath: '.env', 
        }),
        BullModule.registerQueue({ 
            name: 'test-queue',   
            defaultJobOptions: {
                timeout: 3600000, 
            },
        }),
        MongooseModule.forFeature([
            {name: User.name, schema: UserSchema}, 
            {name: Code.name, schema: CodeSchema}, 
            {name: EnterCode.name, schema: EnterCodeSchema},
            {name: PhotoHigh.name, schema: PhotoHighSchema},
        ]), 
        PassportModule,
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
    exports: [JwtModule, UsersServiceService, PassportModule],
})
export class UsersModule {}