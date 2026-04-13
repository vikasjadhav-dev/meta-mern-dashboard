import mongoose, { Document, Schema } from 'mongoose';

export interface WebhookEventDocument extends Document {
  eventType:   string;
  object:      string;
  field:       string;
  payload:     Record<string, unknown>;
  pageId?:     string;
  processedAt?:Date;
  createdAt:   Date;
}

const WebhookEventSchema = new Schema<WebhookEventDocument>({
  eventType:   { type: String, required: true, index: true },
  object:      { type: String, required: true },
  field:       { type: String, required: true },
  payload:     { type: Schema.Types.Mixed, required: true },
  pageId:      { type: String, index: true },
  processedAt: { type: Date },
}, { timestamps: true, versionKey: false });

export const WebhookEventModel =
  mongoose.model<WebhookEventDocument>('WebhookEvent', WebhookEventSchema);
