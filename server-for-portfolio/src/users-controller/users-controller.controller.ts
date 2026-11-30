import { Controller, Get, Body, Post, Param, Patch, UseInterceptors, UploadedFiles, UseGuards, Request, Res, UploadedFile } from '@nestjs/common';
import { CookieJwtGuard } from 'src/cookie-jwt.guard';
import { UsersServiceService } from 'src/users-service/users-service.service';
import { FilesInterceptor } from '@nestjs/platform-express';
import type { Response } from 'express';

@Controller('users-controller')
export class UsersControllerController {

    constructor(private readonly UsersService: UsersServiceService){}

    @Post('check/token')
    @UseGuards(CookieJwtGuard)
    checkToken(@Request() req) {
        return 'OK'
    }

    @Get('get/my/projects')
    @UseGuards(CookieJwtGuard)
    getMyProjects(@Request() req) {
        return this.UsersService.getMyProjects(req.user.email)
    }

    @Post('create/project')
    @UseGuards(CookieJwtGuard)
    @UseInterceptors(FilesInterceptor('photo'))
    createProject(@UploadedFiles() files: Express.Multer.File[], @Body() data: {name: string, comment: string, difficultStars: string, gitHub: string}, @Request() req) {
        const body = {email: req.user.email, ...data, photos: files}
        return this.UsersService.createProject(body)
    }

    @Post('get/project')
    async getProject(@Body() body: {email: string, projectId: string}, @Res() res: Response) {
        const archive = await this.UsersService.getProject(body)
        if (archive) {
            res.set({
                'Content-Type': 'application/zip',
                'Content-Disposition': `attachment; filename="photos_${body.projectId}.zip"`,
            });
            archive.pipe(res)
        } else {
            return res.json({message: 'undefined'})
        }
    }

    @Get('get/email')
    @UseGuards(CookieJwtGuard)
    getEmail(@Request() req) {
        return req.user.email
    }

    @Get('get/user/projects/:email')
    getUserProjects(@Param('email') email: string) {
        return this.UsersService.getUserProjects(email)
    }

}
