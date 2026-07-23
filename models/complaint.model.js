import mongoose from "mongoose";

const complaintSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },

    description: { type: String, trim: true },

    category: {
      type: String,
      enum: ["garbage", "electricity", "water-leakage", "broken-road", "drainage","broken-street-light"],
      required: true,
    },

    image: String,
    location: String,

    
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    status: {
      type: String,
      enum: ["pending", "active", "completed"],
      default: "pending",
    },

    priority: {
      type: String,
      enum: ["low", "medium", "high"],
      default: "medium",
    },

    completedAt: Date,
  },
  { timestamps: true }
);

export const ComplaintModel = mongoose.model('complaint',complaintSchema);