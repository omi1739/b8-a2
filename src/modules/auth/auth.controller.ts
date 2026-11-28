import { Request, Response } from "express"

const signup = async (res : Response, req : Request) => {
    try {

        const {name, email, password, role } = req.body;
        
        if(!name || !email || !password){
            return res.status(400).json({
                success : false,
                message : "Name, Email and Password are require",
            })
        }
        
        
    } catch (error : any) {
        res.status(500).json({
            success: false,
            message: error.message,
            error: error,
        })
    }
}

export const authController = {
    signup,
}