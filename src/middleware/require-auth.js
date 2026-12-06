import User from "../model/user.js";
import { sessionName } from "./session.js";

async function requireAuth(req, res, next) {
  if (!req.session.userId) {
    return res.redirect("/auth/login");
  }

  try {
    const user = await User.findById(req.session.userId).select(
      "_id name email"
    ).lean();

    if (!user) {
      return req.session.destroy(() => {
        res.clearCookie(sessionName);
        res.redirect("/login");
      });
    }


    const username =
      typeof user?.name === 'string' && user.name.trim()
        ? user.name.trim()
        : 'Unknown';


    req.user = {
      ...user, name: username,
      initials: username.charAt(0).toUpperCase()
    };

    next();
  } catch (error) {
    next(error);
  }
}

export default requireAuth;
