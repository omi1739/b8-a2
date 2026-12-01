import { pool } from "../../db";
import jwt, { SignOptions } from "jsonwebtoken";
import bcrypt from "bcrypt";
import config from "../../config";
import AppError from "../../error/error";

interface signUpUser {
    name: string,
    email: string,
    password: string,
    role?: 'attendee' | 'organizer';
}

const signUpUserIntoDB = async (payload: signUpUser) => {

    const { name, email, password, role = "attendee" } = payload;

    if (role !== "attendee" && role !== "organizer") {
        throw new AppError(400, "Invalid user role");
    }

    const user = await pool.query(`
        SELECT id FROM users
        WHERE email = $1
         `, [email]);

    if (user.rows.length > 0) {
        throw new AppError(409, "Email already registered");
    }

    const hashPassword = await bcrypt.hash(password, 10);

    try {
        const result = await pool.query(`
            INSERT INTO users (name,email,password,role)
            VALUES ($1,$2,$3,$4) RETURNING id,name,email,role,created_at,updated_at`
        , [name, email, hashPassword, role]);

        return result;
    } catch (error: any) {
        if (error.code === "23505") {
            throw new AppError(409, "Email already registered");
        }

        throw error;
    }
}

const loginFromDB = async (payload: { email: string, password: string }) => {

    const { email, password } = payload;

    const user = await pool.query(`
        SELECT * FROM users 
        WHERE email = $1
        `, [email])

    if (user.rows.length === 0) {
        throw new AppError(401, "Invalid email or password");
    }

    const matchPassword = await bcrypt.compare(password, user.rows[0].password);

    if (!matchPassword) {
        throw new AppError(401, "Invalid email or password");
    }

    const jwtPayload = {
        id: user.rows[0].id,
        role: user.rows[0].role,
    }

    const accessToken = jwt.sign(jwtPayload, config.jwt_secret, {
        expiresIn: config.jwt_expires_in as SignOptions["expiresIn"],
    })

    const loggedInUser = {
        id: user.rows[0].id,
        name: user.rows[0].name,
        email: user.rows[0].email,
        role: user.rows[0].role,
    }

    return { token: accessToken, user: loggedInUser };
}

export const authService = {
    signUpUserIntoDB,
    loginFromDB
}
