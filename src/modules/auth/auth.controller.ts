import { Request, Response, NextFunction } from "express";
import { authService } from "./auth.service";
import AppError from "../../error/error";


// Signup
const signup = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const { name, email, password } = req.body ?? {};

        if (typeof name !== "string" || !name.trim() ||
            typeof email !== "string" || !email.trim() ||
            typeof password !== "string" || !password) {
            throw new AppError(
                400,
                "Name, email and password are required"
            );
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            throw new AppError(400, "Invalid email address");
        }

        const result = await authService.signUpUserIntoDB(req.body);

        return res.status(201).json({
            success: true,
            message: "User registered successfully",
            data: result.rows[0],
        });

    } catch (error) {
        next(error);
    }
};

// Login
const login = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const { email, password } = req.body ?? {};

        if (typeof email !== "string" || !email.trim() ||
            typeof password !== "string" || !password) {
            throw new AppError(
                400,
                "Email and password are required"
            );
        }

        const result = await authService.loginFromDB({ email, password });

        return res.status(200).json({
            success: true,
            message: "Login successful",
            data: result,
        });

    } catch (error) {
        next(error);
    }
};

export const authController = {
    signup,
    login,
};
