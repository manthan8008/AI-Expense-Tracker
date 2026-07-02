import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { HttpError } from "../utils/http.js";
export function signToken(user) {
    const options = { expiresIn: env.JWT_EXPIRES_IN };
    return jwt.sign(user, env.JWT_SECRET, options);
}
export function authMiddleware(req, _res, next) {
    const header = req.headers.authorization;
    const token = header?.startsWith("Bearer ") ? header.slice(7) : undefined;
    if (!token)
        return next(new HttpError(401, "Authentication required"));
    try {
        req.user = jwt.verify(token, env.JWT_SECRET);
        return next();
    }
    catch {
        return next(new HttpError(401, "Invalid or expired token"));
    }
}
export function currentUser(req) {
    if (!req.user)
        throw new HttpError(401, "Authentication required");
    return req.user;
}
