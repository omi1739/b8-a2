import { NextFunction, Request, Response } from "express";

type UserRole  = "attendee" | "organizer";

const authorizrdRole = (...roles : UserRole[]) => {
    return (req : Request, res: Response, next : NextFunction) => {
        if(!req.user){
            return res.status(401).json({
                success : false,
                message : 'Unauthorized access',
            })
        }

        if(!roles.includes(req.user.role)){
            return res.status(403).json({
                success : false,
                message : 'You do not have the permission to do this action',
            })
        }

        next();

    }
}


export default authorizrdRole;