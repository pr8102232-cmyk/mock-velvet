import cors from "cors";
import express from "express";
import mongoose from "mongoose";
import content from "../shared/content.js";

const PORT = process.env.PORT || 5000;
const URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/velvetluxe";

const nightSchema = new mongoose.Schema({
  title: String,
  place: String,
  when: String,
  status: { type: String, enum: ["open", "held"] },
  note: String,
  order: Number,
});
const orderSchema = new mongoose.Schema({
  room: String,
  when: String,
  note: String,
  order: Number,
});
const questionSchema = new mongoose.Schema({
  q: String,
  a: String,
  order: Number,
});
const pageSchema = new mongoose.Schema({
  title: String,
  line: String,
  video: String,
});
const enquirySchema = new mongoose.Schema({
  name: String,
  email: String,
  night: String,
  note: String,
  createdAt: { type: Date, default: Date.now },
});

const Night = mongoose.model("Night", nightSchema);
const RunningOrder = mongoose.model("RunningOrder", orderSchema);
const Question = mongoose.model("Question", questionSchema);
const Page = mongoose.model("Page", pageSchema);
const Enquiry = mongoose.model("Enquiry", enquirySchema);

let memory = null;

async function seed() {
  if (await Night.countDocuments()) return;
  await Page.create(content.page);
  await Night.insertMany(content.nights.map((night, order) => ({ ...night, order })));
  await RunningOrder.insertMany(content.order.map((row, order) => ({ ...row, order })));
  await Question.insertMany(content.questions.map((row, order) => ({ ...row, order })));
}

async function readPage() {
  if (memory) {
    const { enquiries, ...publicPage } = memory;
    return publicPage;
  }
  const [page, nights, order, questions] = await Promise.all([
    Page.findOne().lean(),
    Night.find().sort({ order: 1 }).lean(),
    RunningOrder.find().sort({ order: 1 }).lean(),
    Question.find().sort({ order: 1 }).lean(),
  ]);
  return {
    page: page || content.page,
    nights,
    order,
    questions,
  };
}

const app = express();
app.use(cors({ origin: ["http://localhost:5173", "http://127.0.0.1:5173"] }));
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, store: memory ? "memory" : "mongodb" });
});

app.get("/api/page", async (_req, res) => {
  res.json(await readPage());
});

app.post("/api/enquiries", async (req, res) => {
  const name = String(req.body?.name || "").trim();
  const email = String(req.body?.email || "").trim();
  const night = String(req.body?.night || "").trim();
  const note = String(req.body?.note || "").trim();
  if (!name || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    res.status(400).json({ error: "Name and a full email are required." });
    return;
  }
  const entry = { name, email, night, note, createdAt: new Date() };
  if (memory) {
    memory.enquiries.push(entry);
  } else {
    await Enquiry.create(entry);
  }
  res.status(201).json({ ok: true });
});

async function start() {
  try {
    await mongoose.connect(URI, { serverSelectionTimeoutMS: 2000 });
    await seed();
    console.log(`MongoDB connected. API on http://localhost:${PORT}`);
  } catch {
    memory = {
      page: content.page,
      nights: content.nights,
      order: content.order,
      questions: content.questions,
      enquiries: [],
    };
    console.log(`MongoDB is not running. In-memory store. API on http://localhost:${PORT}`);
  }
  app.listen(PORT);
}

start();
