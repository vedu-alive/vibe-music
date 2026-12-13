import { User } from "../models/user.model.js";

export const authCallback = async (req, res, next) => {
  try {
    //* trust the verified Clerk session for the id, not the request body
    const clerkId = req.auth.userId;
    const { firstName, lastName, imageUrl } = req.body;
    const fullName = `${firstName || ""} ${lastName || ""}`.trim() || "Anonymous";

    //* create on first sign-in, keep name/avatar in sync afterwards
    await User.findOneAndUpdate(
      { clerkId },
      { $set: { fullName, imageUrl } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    res.status(200).json({ message: "User signed in successfully" });
  } catch (error) {
    next(error);
  }
};
