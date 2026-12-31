import { Schema, model, models, type HydratedDocument } from "mongoose";

export interface PushSubscriptionAttributes {
  endpoint: string;
  keys: {
    p256dh: string;
    auth: string;
  };
  isAdmin: boolean;
  userAgent?: string | null;
}

export type PushSubscriptionDocument = HydratedDocument<PushSubscriptionAttributes>;

const pushSubscriptionSchema = new Schema<PushSubscriptionAttributes>(
  {
    endpoint: { type: String, required: true, unique: true, trim: true },
    keys: {
      p256dh: { type: String, required: true },
      auth: { type: String, required: true },
    },
    isAdmin: { type: Boolean, default: false },
    userAgent: { type: String, default: null },
  },
  { timestamps: true }
);

export const PushSubscriptionModel =
  models.BoxOfficePushSubscription ||
  model<PushSubscriptionAttributes>(
    "BoxOfficePushSubscription",
    pushSubscriptionSchema,
    "boxoffice_push_subscriptions"
  );
