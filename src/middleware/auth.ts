import { NextFunction, Request, Response } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";
import config from "../config";

const auth = async (req: Request, res: Response, next: NextFunction,) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized access",
            });
        }

        const token = authHeader.startsWith("Bearer ")
            ? authHeader.split(" ")[1]
            : authHeader;

        const decode = jwt.verify(token as string, config.jwt_secret) as JwtPayload;

        req.user = {
            id: decode.id,
            role: decode.role as "attendee" | "organizer",
        };

        next();

    } catch (error) {
        return res.status(401).json({
            success: false,
            message: 'Invalid or expired token',
        })
    }
}

export default auth;