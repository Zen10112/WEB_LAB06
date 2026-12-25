import { Schema, model, type InferSchemaType } from 'mongoose';

const postSchema = new Schema(
  {
    username: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    caption: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000,
    },
    mediaUrl: {
      type: String,
      required: true,
      trim: true,
    },
    authorUid: {
      type: String,
      required: true,
      trim: true,
    },
    verified: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

postSchema.index({ createdAt: -1 });

export type PostDocument = InferSchemaType<typeof postSchema>;

export const PostModel = model<PostDocument>('Post', postSchema);
