import { pool } from "../../db";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import config from "../../config";

interface signUpUser {
    name : string,
    email : string,
    password : string,
    role?: 'attendee' | 'organizer';
}

const signUpUserIntoDB = async ( payload : signUpUser) => {

    const {name, email, password , role = "attendee"} = payload;
    const user = await pool.query(`
        SELECT * FROM users 
        WHERE email = $1
         `, [email]);
         
         if(user.rows.length > 0){
            throw new Error('User already exists');
         }

         const hashPassword = await bcrypt.hash(password, 10);

         const result = await pool.query(`
            INSERT INTO users (name,email,password,role)
            VALUES ($1,$2,$3,$4) RETURNING id,name,email,role,created_at`
            ,[  name, email, hashPassword, role]);
           
          return result;  
}

const loginFromDB = async (payload :{email : string , password : string}) =>{

    const {email, password} = payload;

    const user = await pool.query(`
        SELECT * FROM users 
        WHERE email = $1
        `, [email])

       if(user.rows.length === 0){
         throw new Error ("Invalid email or password");
       } 


       const matchPassword = await bcrypt.compare(password, user.rows[0].password);

       if(!matchPassword){
        throw new Error('Invalid email or password');
       }

       const jwtPayload = {
        id : user.rows[0].id,
        name : user.rows[0].name,
        email : user.rows[0].email,
        role : user.rows[0].role,
       }

       const accessToken = jwt.sign(jwtPayload, config.jwt_secret, {expiresIn : "1d"})

       const {password: _, ...userWithoutPassword} = user.rows[0];

       return {accessToken, userWithoutPassword};
}

export const authService = {
    signUpUserIntoDB,
    loginFromDB
}