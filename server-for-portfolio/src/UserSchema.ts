import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { Document } from 'mongoose';

export type UserDocument = User & Document;

@Schema()
class Project {

  @Prop({ required: true })
  id: string;

  @Prop({ required: true })
  name: string;

  @Prop({ required: false })
  comment: string;

  @Prop({ required: true })
  difficult: string;  

  @Prop({ required: false })
  href: string;

  @Prop({ required: false })
  photos: [string];

}

@Schema()
export class User {

  @Prop({ required: true })
  email: string;

  @Prop({ required: false })
  password: string;

  @Prop({ required: true })
  versionToken: number;  

  @Prop({ required: false })
  ban: boolean;

  @Prop({ required: false })
  projects: [Project]

}


export const UserSchema = SchemaFactory.createForClass(User);