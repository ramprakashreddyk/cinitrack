import { Schema, model, models, type HydratedDocument } from "mongoose";

export type NotificationType =
  | "weekly-digest"
  | "new-releases"
  | "admin-review"
  | "milestone";

export interface WeeklyNotificationAttributes {
  title: string;
  body: string;
  url: string;
  weekKey: string;
  type: NotificationType;
  movieCount: number;
  adminOnly: boolean;
}

export type WeeklyNotificationDocument =
  HydratedDocument<WeeklyNotificationAttributes>;

const weeklyNotificationSchema = new Schema<WeeklyNotificationAttributes>(
  {
    title: { type: String, required: true, trim: true },
    body: { type: String, required: true, trim: true },
    url: { type: String, default: "/movies?status=upcoming" },
    weekKey: { type: String, required: true, index: true },
    type: {
      type: String,
      enum: ["weekly-digest", "new-releases", "admin-review", "milestone"],
      default: "weekly-digest",
    },
    movieCount: { type: Number, default: 0 },
    adminOnly: { type: Boolean, default: false },
  },
  { timestamps: true }
);

weeklyNotificationSchema.index({ createdAt: -1 });

export const WeeklyNotificationModel =
  models.BoxOfficeNotification ||
  model<WeeklyNotificationAttributes>(
    "BoxOfficeNotification",
    weeklyNotificationSchema,
    "boxoffice_notifications"
  );
