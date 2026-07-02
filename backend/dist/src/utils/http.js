import { ZodError } from "zod";
export class HttpError extends Error {
    statusCode;
    constructor(statusCode, message) {
        super(message);
        this.statusCode = statusCode;
    }
}
export const asyncHandler = (handler) => (req, res, next) => {
    Promise.resolve(handler(req, res, next)).catch(next);
};
export function errorHandler(error, req, res, _next) {
    if (error instanceof ZodError) {
        return res.status(422).json({
            message: "Validation failed",
            errors: error.flatten()
        });
    }
    if (error instanceof HttpError) {
        return res.status(error.statusCode).json({ message: error.message });
    }
    console.error(error);
    return res.status(500).json({ message: "Something went wrong" });
}
export function requireId(value) {
    if (typeof value !== "string" || !value)
        throw new HttpError(400, "Missing resource id");
    return value;
}
