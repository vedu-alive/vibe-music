import { clerkClient } from "@clerk/express";

export const protectedRoutes = (req, res, next) => {
  if (!req.auth?.userId) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  next();
};

export const isAdminUser = async (userId) => {
  if (!userId || !process.env.ADMIN_EMAIL) return false;
  const currentUser = await clerkClient.users.getUser(userId);
  return (
    currentUser.primaryEmailAddress?.emailAddress?.toLowerCase() ===
    process.env.ADMIN_EMAIL.toLowerCase()
  );
};

export const requireAdmin = async (req, res, next) => {
  try {
    if (!(await isAdminUser(req.auth.userId))) {
      return res.status(403).json({ message: "Forbidden" });
    }
    next();
  } catch (error) {
    next(error);
  }
};
