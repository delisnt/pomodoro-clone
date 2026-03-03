const express = require("express");
const cors = require("cors"); // 1. Importa cors
const app = express();
const port = 3000;

app.use(
  cors({
    origin: "http://localhost:3001",
  }),
);

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});

app.get("/", (req, res) => {
  res.json("hello world");
});

app.use(express.json()); // Senza questo, req.body sarà undefined!

app.post("/post/", (req, res) => {
  console.log("Il frontend mi ha scritto:", req.body.messaggio);

  res.json({
    status: "Ricevuto!",
    haiInviato: req.body.messaggio,
  });
});
