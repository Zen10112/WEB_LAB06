import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

const postSchema = new Schema(
  {
    authorUid: {
      type: String,
      required: true,
      trim: true,
    },
    mediaUrl: {
      type: String,
      required: true,
      trim: true,
    },
    caption: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000,
    },
  },
  {
    timestamps: true,
    strict: true,
  },
);

postSchema.index({ createdAt: -1 });
postSchema.index({ authorUid: 1, createdAt: -1 });

export type PostRecord = InferSchemaType<typeof postSchema>;

export const Post: Model<PostRecord> =
  (mongoose.models.Post as Model<PostRecord> | undefined) ??
  mongoose.model<PostRecord>('Post', postSchema);
