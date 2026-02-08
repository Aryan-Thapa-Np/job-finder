import express from "express";
import cors from "cors";
import scrapper from "./scrapper.js";

const app = express();

app.use(
  cors({
    origin: "*",
    methods: "*",
    allowedHeaders: "*",
  }),
);

app.get("/", (req, res) => {
  res.send("Hello world");
});

app.get("/api/get-jobs", async (req, res) => {
  try {
    const jobs = await scrapper();
    res.status(200).json({
      data: jobs,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      error: error.message,
    });
  }
});

app.listen(4000, () => {
  console.log("Server running on port 4000");
});
