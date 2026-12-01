import express, { Application, Request, Response } from 'express';
import { authRoute } from './modules/auth/auth.route';
import { eventRouter } from './modules/event/event.route';
import { bookingRouter } from './modules/booking/booking.route';
import globalErrorHandler from './middleware/globalErrorHandler';

const app : Application = express();

app.use(express.json());
app.use(express.urlencoded({extended : true}));

app.use('/api/v1/auth', authRoute )

app.use('/api/v1/events', eventRouter)

app.use('/api/v1/bookings' , bookingRouter);

app.get('/',(req : Request, res : Response) => {
    res.status(200).json({
        success : true,
        message : "EventHive API is running",
    })
})

app.use((req: Request, res: Response) => {
    res.status(404).json({
        success: false,
        message: "Route not found",
    })
})

app.use(globalErrorHandler);


export default app;
