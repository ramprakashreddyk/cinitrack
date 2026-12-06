import mongoose, { Schema, Document, Model, Types } from "mongoose";
import type { AuditAction } from "@/types";

export interface IAuditLogDocument extends Document {
  adminId: Types.ObjectId;
  action: AuditAction;
  entityType: string;
  entityId: string;
  details?: Record<string, unknown> | null;
  timestamp: Date;
}

const AuditLogSchema = new Schema<IAuditLogDocument>(
  {
    adminId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    action: {
      type: String,
      enum: [
        "CREATE",
        "UPDATE",
        "DELETE",
        "PUBLISH",
        "UNPUBLISH",
        "ARCHIVE",
        "RESTORE",
        "ROLE_CHANGE",
        "STATUS_CHANGE",
        "MODERATE",
      ],
      required: true,
    },
    entityType: { type: String, required: true, trim: true, maxlength: 100 },
    entityId: { type: String, required: true, trim: true, maxlength: 100 },
    details: { type: Schema.Types.Mixed, default: null },
    timestamp: { type: Date, default: Date.now, required: true },
  },
  {
    timestamps: false,
    collection: "audit_logs",
  }
);

AuditLogSchema.index({ timestamp: -1 });
AuditLogSchema.index({ adminId: 1, timestamp: -1 });

export const AuditLogModel: Model<IAuditLogDocument> =
  mongoose.models.AuditLog ||
  mongoose.model<IAuditLogDocument>("AuditLog", AuditLogSchema);
