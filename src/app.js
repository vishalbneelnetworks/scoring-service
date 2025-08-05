import express from "express";
import { errorHandler } from "./utils/errorHandler.js";

const app = express();

app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ limit: "16kb", extended: true }));
app.use(express.static("public"));

app.get("/", (req, res) => {
  res.send("Hello World");
});

app.use((req, res) => {
  res.status(404).json({ message: "no route found" });
});

app.use(errorHandler);
export default app;
