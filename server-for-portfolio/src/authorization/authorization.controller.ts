import { NewUserDto } from 'src/NewUserDto';
import { AuthorizationService } from './authorization.service';
import { Controller, Get, Body, Post, Param, Patch, UseInterceptors, UploadedFiles, UseGuards, Request, Res, UploadedFile, Req } from '@nestjs/common';
import { CreateUser } from 'src/CreateUser';
import { AuthGuard } from '@nestjs/passport';
import type { Response } from 'express';
import { CookieJwtGuard } from 'src/cookie-jwt.guard';
import type { Request as ExpressRequest } from 'express';
import { JwtService } from '@nestjs/jwt';
import { ChangePass } from 'src/ChangePass';

@Controller('authorization-controller')
export class AuthorizationController {
  constructor(private readonly authorizationService: AuthorizationService, private readonly jwtService: JwtService) {}

  @Post('enter')
  enter(@Body() body: {login: string, password: string, mobile?: string}, @Res({ passthrough: true }) response: Response) {
    return this.authorizationService.enter(body, response)
  }

  @Post('send/code')
  sendCode(@Body() body: NewUserDto) {
    return this.authorizationService.sendCode(body)
  }

  @Post('reg/user')
  regUser(@Body() body: CreateUser, @Res({ passthrough: true }) response: Response) {
    return this.authorizationService.regUser(body, response)
  }

  @Post('send/enter/code/:email') 
  sendEnterCode(@Param('email') email: string) {
    return this.authorizationService.sendEnterCode(email)
  }

  @Post('email/enter')
  emailEnter(@Body() body: {email: string, code: string}, @Res({ passthrough: true }) response: Response) {
    return this.authorizationService.emailEnter(body, response)
  }

  @Get('google/auth')
  @UseGuards(AuthGuard('google'))
    async googleAuthRedirect(@Request() req, @Res() res: Response) {
    const token = req.user.token
    const refreshToken = req.user.refreshToken
    const regStatus = req.user.reg
    const userEmail = req.user.email
    res.cookie('accessToken', token, {
      httpOnly: true,
      sameSite: 'strict',
      maxAge: 60 * 60 * 1000, 
    });
    res.redirect(`http://localhost:3000/auth/${refreshToken}/${regStatus}/${userEmail}`);
  }

  @Patch('get/new/token')
  getNewToken(@Body() data: {refreshToken: string}, @Res({ passthrough: true }) response: Response) {
    const body = {...data, refreshToken: JSON.parse(data.refreshToken)}
    return this.authorizationService.getNewToken(body, response)
  }

  @Get('change/token')
  @UseGuards(CookieJwtGuard)
  async changeToken(@Request() req, @Res({ passthrough: true }) response: Response) {
    const email = req.user.email
    return this.authorizationService.changeToken(email, response)
  }

  @Get('get/token')
  async getToken(@Request() req) {
    const token = req.cookies?.accessToken
    return token
  }

  @Get('google')
  @UseGuards(AuthGuard('google'))
  async googleAuth() {}

  @Post('save/token')
  saveToken(@Body() body: {accessToken: string}, @Res() res: Response) {
    res.cookie('accessToken', body.accessToken, {
      httpOnly: true,
      sameSite: 'strict',
      maxAge: 60 * 60 * 1000, 
    });
    return 'OK'
  }

  @Post('check/ban/user')
  @UseGuards(CookieJwtGuard)
  checkBanUser(@Request() req, @Res({ passthrough: true }) response: Response) {
    const body = {email: req.user.email, response: response}
    return this.authorizationService.checkBanUser(body)
  }

  @Post('change/pass')
  changePass(@Body() data: ChangePass, @Req() req: ExpressRequest, @Res({ passthrough: true }) res: Response) {
    const token = req.cookies['passChangeToken'];
    const payload = this.jwtService.verify(token, {
      secret: process.env.JWT_SECRET,
    })
    const body = {email: payload.email, password: data.newPassword}
    return this.authorizationService.changePass(body, res)
  }



}
