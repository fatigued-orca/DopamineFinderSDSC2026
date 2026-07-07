import { Schema, model, type HydratedDocument, Types } from 'mongoose';

export interface Profile {
    userId: Types.ObjectId;
    firstName: string;
    lastName: string;
    username: string;
    email: string;
    // dateJoined: Date;
    
    createdAt: Date;
    updatedAt: Date;
}

export type ProfileDocument = HydratedDocument<Profile>;

const profileSchema = new Schema<Profile>(
    {
        userId: {
            type: Schema.Types.ObjectId,
			required: true,
			ref: 'User',
			unique: true,
        },
        firstName: {
            type: String,
            required: true,
            trim: true,
            maxlength: 30
        },
        lastName: {
            type: String,
            required: true,
            trim: true,
            maxlength: 30
        },
        username: {
            type: String,
            required: true,
            trim: true,
            maxlength: 30
        },
        email: {
            type: String,
            required: true,
            trim: true,
            lowercase: true,
            maxlength: 100
        },
        // dateJoined: {
        //     type: Date,
        //     required: true
        // }
    },
    {
        timestamps: true,
    },
);

export const ProfileModel = model<Profile>('Profile', profileSchema);