import { BadRequestException, Body, Inject, Injectable, forwardRef } from '@nestjs/common';
import { PhotoHigh, PhotoHighDocument } from 'src/PhotoHighSchema';
import { Model } from 'mongoose';
import { InjectModel } from '@nestjs/mongoose';
import { User, UserDocument } from 'src/UserSchema';
import { v4 as uuidv4 } from 'uuid';
import * as archiverModule from 'archiver';

const archiver = (
  (archiverModule as any).default ?? archiverModule
) as (format: string, options?: any) => any;


@Injectable()
export class UsersServiceService {

    constructor(@InjectModel(PhotoHigh.name) private photoHighModel: Model<PhotoHighDocument>, @InjectModel(User.name) private userModel: Model<UserDocument>) {}

    async getMyProjects(email: string) {
        const findUser = await this.userModel.findOne({email: email})
        if (findUser) {
            return findUser.projects
        }
    }

    async createProject(body: {email: string, photos: any, name: string, comment: string, difficultStars: string, gitHub: string}) {
        const findUser = await this.userModel.findOne({email: body.email})
        if (findUser) {
            let resultPhotosBuffer: Buffer[] = []
            for (let photo of body.photos) {
                resultPhotosBuffer = [...resultPhotosBuffer, photo.buffer]
            }
            const resultPhotos = resultPhotosBuffer.map(el => {
                return {
                    id: uuidv4(),
                    photo: el,
                }
            })
            for (let item of resultPhotos) {
                const photo = new this.photoHighModel(item)
                await photo.save()
            }
            const photosId = resultPhotos.map(el => el.id)
            const resultProjects = [...findUser.projects, {id: uuidv4(), name: body.name, comment: body.comment, difficult: body.difficultStars, href: body.gitHub, photos: photosId}]
            await this.userModel.findOneAndUpdate({email: body.email}, {projects: resultProjects}, {new: true})
            return 'OK'
        }
    }

    async getProject(body: {email: string, projectId: string}) {
        const findUser = await this.userModel.findOne({email: body.email})
        if (findUser) {
            const findProject = findUser.projects.find(el => el.id === body.projectId)
            if (findProject) {
                let photos: Buffer[] = []
                for (let item of findProject.photos) {
                    const findPhoto = await this.photoHighModel.findOne({id: item})
                    if (findPhoto) {
                        photos = [...photos, findPhoto.photo]
                    }
                }
                const archive = archiver('zip')
                for (const [index, photo] of photos.entries()) {
                    archive.append(photo, {name: `${index}`})
                }
                archive.append(JSON.stringify(findProject, null, 2), {
                    name: 'metadata.json',
                })
                archive.finalize()
                return archive
            } else {
                return null
            }
        } else {
            return null
        }
    }

    async getUserProjects(email: string) {
        const findUser = await this.userModel.findOne({email: email})
        if (findUser) {
            return findUser.projects
        }
    }

}


