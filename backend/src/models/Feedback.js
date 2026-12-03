import mongoose, { Schema } from "mongoose";

const feedbackSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "Auth",
      required: true,
      index: true,
    },
    userName: { type: String, trim: true, maxlength: 256 },
    userEmail: { type: String, trim: true, lowercase: true, maxlength: 320 },
    userRole: {
      type: String,
      enum: [
        "client_owner",
        "client_member",
        "security_engineer",
        "developer",
        "malware_analyst",
      ],
      required: true,
    },
    category: {
      type: String,
      enum: ["Suggestion", "Bug report", "Other"],
      required: true,
    },
    message: { type: String, required: true, trim: true, maxlength: 2000 },
    page: { type: String, trim: true, maxlength: 512, default: "" },
  },
  { timestamps: true },
);

const Feedback =
  mongoose.models.Feedback || mongoose.model("Feedback", feedbackSchema);

export default Feedback;
