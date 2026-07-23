import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: true,
      minlength: 6,
      select: false, 
    },

    role: {
      type: String,
      enum: ["admin", "worker", "user"],
      default: "user",
      immutable: true, 
    },

    
    address: String,
    profileImage: String,
    isVerified: {
      type: Boolean,
      default: false,
    },

   workerDetails: {
  type: {
    department: {
      type: String,
      enum: ["garbage", "cleaning", "electricity", "water", "road", "drainage"],
    },
    experience: { type: Number, default: 0 },
    isAvailable: { type: Boolean, default: true },
    shift: {
      type: String,
      enum: ["morning", "evening", "night"],
    },
    assignedArea: String,
    assignedTasks: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Complaint",
      },
    ],
    completedTasks: { type: Number, default: 0 },
  },
  default: undefined 
}
  },
  { timestamps: true }
);

export const UserModel = mongoose.model('User',userSchema);