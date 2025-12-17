const express = require("express");
const bodyParser = require("body-parser");
const { nanoid } = require("nanoid");
const auth = require("../middlewares/auth");
const authRouter = express.Router();
const { findUserByUsername, createSession, deleteSession } = require("../helpers/authHelper");
const hash = require("../helpers/hash");
const createMarkingDemoNote = require("../helpers/demoNote");

// Главная страница
authRouter.get("/", auth(), (req, res, next) => {
  if (!req.user) {
    res.render("index", {
      authError: req.query.authError === "true" ? "Ошибка имени пользователя или пароля" : req.query.authError,
    });
  } else {
    res.redirect("/dashboard");
  }
});

// Авторизация
authRouter.post("/login", bodyParser.urlencoded({ extended: false }), async (req, res) => {
  const { username, password } = req.body;
  const hashPassword = hash(password);

  const user = await findUserByUsername(req.db, username);

  if (!user || user.password !== hashPassword) {
    return res.redirect("/?authError=true");
  }

  const sessionId = await createSession(req.db, user.userId);
  res.cookie("sessionId", sessionId, { httpOnly: true }).redirect("/");
});

// Регистрация
authRouter.post("/signup", bodyParser.urlencoded({ extended: false }), async (req, res) => {
  const username = req.body.username.trim();
  const hashPassword = hash(req.body.password);

  const user = await findUserByUsername(req.db, username);

  if (user) {
    return res.redirect("/?authError=true");
  }

  await req.db.collection("users").insertOne({
    userId: nanoid(),
    username: username,
    password: hashPassword,
  });

  const currentUser = await findUserByUsername(req.db, username);
  const sessionId = await createSession(req.db, currentUser.userId);

  const { textExample, html } = createMarkingDemoNote();

  await req.db.collection("notes").insertOne({
    title: "Demo",
    text: textExample,
    noteId: nanoid(),
    userId: currentUser.userId,
    html: html,
    created: new Date(),
    isArchived: false,
  });

  res.cookie("sessionId", sessionId, { httpOnly: true }).redirect("/");
});

// Выход
authRouter.get("/logout", auth(), async (req, res) => {
  if (!req.user) {
    return res.redirect("/");
  }

  await deleteSession(req.db, req.sessionId);
  res.clearCookie("sessionId").redirect("/");
});

module.exports = authRouter;
