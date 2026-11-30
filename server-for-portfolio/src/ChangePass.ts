import { IsEmail, IsNotEmpty, IsString, MinLength } from 'class-validator';

export class ChangePass {
    @IsNotEmpty({message: 'Пожалйуста, введите пароль'})
    @MinLength(8, {message: 'Пароль должен состоять не менее чем из 8 символов'})
    @IsString()
    newPassword: string;
}