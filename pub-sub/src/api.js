import express from 'express';
import Redis from 'ioredis'

const app = express();

app.use(express.json());

const publisher = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');

app.post('/notification', async (req, res) => {
    const paylaod = {
        title: req.body.title || "Default Title",
        createdAt: new Date().toISOString()
    }

    const receivers = await publisher.publish("notification", JSON.stringify(paylaod));
    res.json({ message: `Notification sent to ${receivers} subscribers` })
})

app.listen(3000, () => {
    console.log("Running!");
})