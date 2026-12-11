
import mongoose, { Schema, Document, Types } from "mongoose";

export interface IConversation extends Document {
  members: Types.ObjectId[];
  isGroup: boolean;
  groupName: string;
  groupAvatar: string;
  groupAdmin: Types.ObjectId | null;
  lastMessage: Types.ObjectId | null;
  directKey?: string;
}

const conversationSchema = new Schema<IConversation>(
  {
    members: [
      {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true,
      },
    ],

    isGroup: {
      type: Boolean,
      default: false,
    },

    groupName: {
      type: String,
      default: "",
    },

    groupAvatar: {
      type: String,
      default: "",
    },

    groupAdmin: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    lastMessage: {
      type: Schema.Types.ObjectId,
      ref: "Message",
      default: null,
    },

    directKey: {
      type: String,
      unique: true,
      sparse: true,
    },
  },
  { timestamps: true }
);

conversationSchema.index({ members: 1 });

const Conversation = mongoose.model<IConversation>(
  "Conversation",
  conversationSchema
);

export default Conversation;
