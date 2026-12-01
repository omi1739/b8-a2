import dotenv from 'dotenv'
import path from 'node:path'

dotenv.config({
    path: path.join(process.cwd(), '.env')
})

const config = {
    port: Number(process.env.PORT) || 8000,
    connection_string: process.env.DATABASE_URL as string,
    jwt_secret: process.env.JWT_SECRET as string,
    jwt_expires_in: process.env.JWT_EXPIRES_IN || '7d',
}

if (!config.connection_string || !config.jwt_secret) {
    throw new Error('DATABASE_URL and JWT_SECRET must be set')
}

export default config
