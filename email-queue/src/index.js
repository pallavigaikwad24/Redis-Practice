import express, { json } from 'express'
import Redis from 'ioredis'

const app = express();
app.use(express.json());

const redis = new Redis(process.env.REDIS_URL || "redis://localhost:6379")

const QUEUE_KEY = 'queue:emails';

app.post("/emails", async (req, res) => {
    const job = {
        to: req.body.to,
        subject: req.body.subject || 'No subject',
        body: req.body.body || 'No content',
        createdAt: new Date().toISOString()
    }
    await redis.lpush(QUEUE_KEY, JSON.stringify(job)); // lpush id left push
    res.json({ queued: true, job })
})

app.get("/emails/process", async (req, res) => {
    const rawjob = await redis.rpop(QUEUE_KEY);
    if (!rawjob)
        return res.json({ message: 'No jobs in the queue' })
    const job = JSON.parse(rawjob);
    res.json({ message: 'Email sent', job })
})

app.listen(3000, () => {
    console.log("Running!");
})