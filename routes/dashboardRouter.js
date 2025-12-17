const express = require("express");
const auth = require("../middlewares/auth");
const dashboardRouter = express.Router();
const convertMarkdown = require("../helpers/markdown");
const {
  createNote,
  getNoteById,
  editNote,
  addNoteToArchive,
  restoreNote,
  deleteNote,
  deleteArchive,
  filterNotesByDate,
  createPaginatedData,
  checkHasMore,
  searchFilteredNotes,
} = require("../helpers/noteHelper");

// Отрендерить страницу dashboard
dashboardRouter.get("/", auth(), async (req, res) => {
  res.render("dashboard", { username: req.user.username });
});

// Получить все заметки по фильтрам
dashboardRouter.get("/all", auth(), async (req, res) => {
  try {
    const userNotes = await req.db.collection("notes").find({ userId: req.user.userId, isArchived: false }).toArray();
    const notesLimit = 5;
    let filterOption = req.query.age;
    let currentPage = Number(req.query.page);
    let searchString = req.query.search;

    switch (filterOption) {
      case "1month":
        const userOneMontnsNotes = await filterNotesByDate(userNotes, 1);

        if (!userOneMontnsNotes.length || searchString !== "") {
          res.json({
            data: searchFilteredNotes(userOneMontnsNotes, searchString),
            hasMore: false,
          });
        } else {
          const paginatedData = createPaginatedData(userOneMontnsNotes, notesLimit, currentPage);
          res.json({
            data: paginatedData,
            hasMore: checkHasMore(userOneMontnsNotes.length, notesLimit, currentPage),
          });
        }
        break;
      case "3months":
        const userThreeMontnsNotes = await filterNotesByDate(userNotes, 3);

        if (!userThreeMontnsNotes.length || searchString !== "") {
          res.json({
            data: searchFilteredNotes(userThreeMontnsNotes, searchString),
            hasMore: false,
          });
        } else {
          const paginatedData = createPaginatedData(userThreeMontnsNotes, notesLimit, currentPage);
          res.json({
            data: paginatedData,
            hasMore: checkHasMore(userThreeMontnsNotes.length, notesLimit, currentPage),
          });
        }
        break;
      case "alltime":
        if (!userNotes.length || searchString !== "") {
          res.json({
            data: searchFilteredNotes(userNotes, searchString),
            hasMore: false,
          });
        } else {
          const paginatedData = createPaginatedData(userNotes, notesLimit, currentPage);
          res.json({
            data: paginatedData,
            hasMore: checkHasMore(userNotes.length, notesLimit, currentPage),
          });
        }
        break;
      case "archive":
        const userArchiveNotes = await req.db
          .collection("notes")
          .find({ userId: req.user.userId, isArchived: true })
          .toArray();

        if (!userArchiveNotes.length || searchString !== "") {
          res.json({
            data: searchFilteredNotes(userArchiveNotes, searchString),
            hasMore: false,
          });
        } else {
          const paginatedData = createPaginatedData(userArchiveNotes, notesLimit, currentPage);
          res.json({
            data: paginatedData,
            hasMore: checkHasMore(userArchiveNotes.length, notesLimit, currentPage),
          });
        }
        break;
    }
  } catch (error) {
    console.error(error);
  }
});

// Создать заметку
dashboardRouter.post("/create", auth(), async (req, res) => {
  try {
    const html = convertMarkdown(req.body.text);
    const data = await createNote(req.db, req.user.userId, req.body.title, req.body.text, html);

    res.json(data);
  } catch (error) {
    console.error(error);
  }
});

// Получить заметку по id
dashboardRouter.get("/:id", auth(), async (req, res) => {
  try {
    const data = await getNoteById(req.db, req.params.id);

    res.json(data);
  } catch (error) {
    console.error(error);
  }
});

// Редактировать заметку
dashboardRouter.patch("/edit", auth(), async (req, res) => {
  try {
    const html = convertMarkdown(req.body.text);
    const data = await editNote(req.db, req.body.id, req.body.title, req.body.text, html);

    res.json(data);
  } catch (error) {
    console.error(error);
  }
});

// Добавить заметку в архив
dashboardRouter.patch("/archive", auth(), async (req, res) => {
  try {
    const data = await addNoteToArchive(req.db, req.body.id);

    res.json(data);
  } catch (error) {
    console.error(error);
  }
});

// Восстановить заметку из архива
dashboardRouter.patch("/unarchive", auth(), async (req, res) => {
  try {
    const data = await restoreNote(req.db, req.body.id);

    res.json(data);
  } catch (error) {
    console.error(error);
  }
});

// Удалить заметку
dashboardRouter.delete("/:id", auth(), async (req, res) => {
  try {
    await deleteNote(req.db, req.params.id);

    res.json({});
  } catch (error) {
    console.error(error);
  }
});

// Удалить архив
dashboardRouter.delete("/", auth(), async (req, res) => {
  try {
    await deleteArchive(req.db, req.user.userId);

    res.json({});
  } catch (error) {
    console.error(error);
  }
});

module.exports = dashboardRouter;
