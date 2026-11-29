import { Request, Response } from "express"
import { authService } from "./auth.service";

const signup = async (req : Request , res : Response) => {
    try {

        const {name, email, password, role } = req.body;
        
        

        if(!name || !email || !password){
            return res.status(400).json({
                success : false,
                message : "Name, Email and Password are require",
            })
        }

        const result = await authService.signUpUserIntoDB(req.body)
       return res.status(201).json({
            success : true,
            message : "User registered successfully",
            data : result.rows[0],
        })

        
    } catch (error : any) {
        res.status(500).json({
            success: false,
            message: "Internal server error",
            error: error,
        })
    }
}

const login = async (req : Request, res : Response) => {
    try {

        const {email , password} = req.body;

        if(!email || !password){
            return res.status(400).json({
                success : false,
                message : "Email and password are required",
            })
        }

        const result = await authService.loginFromDB(req.body);

        res.status(200).json({
            success : true,
            message : "Login Successfull",
            data : result
        })
        
    } catch (error) {
        res.status(500).json({
            success: false,
            message: (error as any).message || "Internal server error",
            error: error,
        })
    }
}


export const authController = {
    signup,
    login,
}