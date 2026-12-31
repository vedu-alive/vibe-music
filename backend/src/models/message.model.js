import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema({
    senderId: {
        type: String, //* This is the user's clerkId
        required: true,
    },
    receiverId: {
        type: String, //* This is the user's clerkId
        required: true,
    },
    content: {
        type: String,
        required: true,
    },
    //* messages saved before this field existed have no value and count as read
    read: {
        type: Boolean,
        default: false,
    },
}, { timestamps: true });
messageSchema.index({ receiverId: 1, read: 1 });
export const Message = mongoose.model("Message", messageSchema);