import { Request, Response, NextFunction } from "express";
import AppError from "../error/error";

const globalErrorHandler = (
    error: any,
    req: Request,
    res: Response,
    next: NextFunction
) => {
    let statusCode = 500;
    let message = "Internal server error";

    if (error instanceof AppError) {
        statusCode = error.statusCode;
        message = error.message;
    } else if (error.type === "entity.parse.failed") {
        statusCode = 400;
        message = "Invalid JSON body";
    } else if (error.code === "23505") {
        statusCode = 409;
        message = "Resource already exists";
    } else if (["22P02", "22007", "22003"].includes(error.code)) {
        statusCode = 400;
        message = "Invalid input";
    } else if (error.status >= 400 && error.status < 500) {
        statusCode = error.status;
        message = error.message || "Invalid request";
    }

    if (statusCode >= 500) {
        console.error(error);
    }

    if (res.headersSent) {
        return next(error);
    }

    return res.status(statusCode).json({
        success: false,
        message,
    });
};

export default globalErrorHandler;
