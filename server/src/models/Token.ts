import mongoose, { Document, Schema } from 'mongoose';

export interface TokenDocument extends Document {
  userId:     string;
  accessToken:string;
  tokenType:  'short_lived' | 'long_lived' | 'page';
  expiresAt?: Date;
  scopes:     string[];
  pageId?:    string;
  pageName?:  string;
  createdAt:  Date;
  updatedAt:  Date;
}

const TokenSchema = new Schema<TokenDocument>({
  userId:      { type: String, required: true, index: true },
  accessToken: { type: String, required: true },
  tokenType:   { type: String, enum: ['short_lived','long_lived','page'], required: true },
  expiresAt:   { type: Date, default: null },
  scopes:      { type: [String], default: [] },
  pageId:      { type: String, default: null },
  pageName:    { type: String, default: null },
}, { timestamps: true, versionKey: false });

TokenSchema.index({ userId: 1, tokenType: 1 });
// TTL index — MongoDB auto-removes expired tokens
TokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0, sparse: true });

export const TokenModel = mongoose.model<TokenDocument>('Token', TokenSchema);
