const { nanoid } = require("nanoid");

// Создать заметку
const createNote = async (db, userId, title, text, html) => {
  const noteId = nanoid();

  await db.collection("notes").insertOne({
    title: title,
    text: text,
    noteId: noteId,
    userId: userId,
    html: html,
    created: new Date(),
    isArchived: false,
  });

  const currentNote = await db.collection("notes").findOne({ noteId: noteId });
  return currentNote;
};

// Получить заметку по id
const getNoteById = async (db, noteId) => await db.collection("notes").findOne({ noteId: noteId });

// Редактировать заметку
const editNote = async (db, noteId, title, text, html) => {
  await db.collection("notes").findOneAndUpdate(
    {
      noteId: noteId,
    },
    {
      $set: { title: title, text: text, html: html },
    },
  );

  const currentNote = await db.collection("notes").findOne({ noteId: noteId });
  return currentNote;
};

// Добавить заметку в архив
const addNoteToArchive = async (db, noteId) => {
  await db.collection("notes").findOneAndUpdate(
    {
      noteId: noteId,
    },
    {
      $set: { isArchived: true },
    },
  );

  const currentNote = await db.collection("notes").findOne({ noteId: noteId });
  return currentNote;
};

// Восстановить заметку из архива
const restoreNote = async (db, noteId) => {
  await db.collection("notes").findOneAndUpdate(
    {
      noteId: noteId,
    },
    {
      $set: { isArchived: false },
    },
  );

  const currentNote = await db.collection("notes").findOne({ noteId: noteId });
  return currentNote;
};

// Удалить заметку
const deleteNote = async (db, noteId) => await db.collection("notes").deleteOne({ noteId: noteId });

// Удалить архив
const deleteArchive = async (db, userId) => {
  const allArchiveNotes = await db.collection("notes").find({ userId: userId, isArchived: true }).toArray();

  if (allArchiveNotes.length) {
    await db.collection("notes").deleteMany({ isArchived: true });
  } else {
    return;
  }
};

// Отфильтровать заметки по количеству прошедших месяцев
const filterNotesByDate = async (data, numberMounts) => {
  const result = [];
  const today = new Date();

  for (const note of data) {
    const monthDiff =
      today.getMonth() - note.created.getMonth() + 12 * (today.getFullYear() - note.created.getFullYear());

    if (monthDiff < numberMounts) {
      result.push(note);
    }
  }

  return result;
};

// Обрезать данные для пагинации
const createPaginatedData = (data, numberNotes, page) => {
  const firstIndex = numberNotes * page - numberNotes;
  const lastIndex = firstIndex + numberNotes;
  const result = data.slice(firstIndex, lastIndex);

  return result;
};

// Проверка отображения кнопки "Загрузить еще"
const checkHasMore = (dataLength, noteLimit, page) => {
  const count = Math.ceil(dataLength / noteLimit);

  if (count > page) {
    return true;
  } else {
    return false;
  }
};

// Отфильтровать заметки по поиску
const searchFilteredNotes = (data, searchString) =>
  data.filter((note) => note.title.toLowerCase().includes(searchString.toLowerCase()));

module.exports = {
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
};
