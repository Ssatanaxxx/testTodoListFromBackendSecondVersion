require("dotenv").config();

const express = require("express");
const nunjucks = require("nunjucks");
const cookieParser = require("cookie-parser");
const authRouter = require("./routes/authRouter");
const dashboardRouter = require("./routes/dashboardRouter");

const app = express();
const { MongoClient } = require("mongodb");
const clientPromise = MongoClient.connect(process.env.DB_URI);

app.use(async (req, res, next) => {
  try {
    const client = await clientPromise;
    req.db = client.db("notes");
    next();
  } catch (err) {
    next(err);
  }
});

nunjucks.configure("views", {
  autoescape: true,
  express: app,
});

app.set("view engine", "njk");
app.use(express.static("public"));
app.use(express.json());
app.use(cookieParser());

app.use("/", authRouter);
app.use("/dashboard", dashboardRouter);

const port = process.env.PORT || 3000;

app.listen(port, () => {
  console.log(`Listening on http://localhost:${port}`);
});
