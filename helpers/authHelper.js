const { nanoid } = require("nanoid");

// Найти юзера по юзернейму
const findUserByUsername = async (db, username) => db.collection("users").findOne({ username });

// Найти юзера по id сессии
const findUserBySessionId = async (db, sessionId) => {
  const session = await db.collection("sessions").findOne({ sessionId }, { projection: { userId: 1 } });

  if (!session) {
    return;
  }

  return db.collection("users").findOne({ userId: session.userId });
};

// Создать сессию
const createSession = async (db, userId) => {
  const sessionId = nanoid();

  await db.collection("sessions").insertOne({
    userId: userId,
    sessionId: sessionId,
  });

  return sessionId;
};

// Удалить сессию
const deleteSession = async (db, sessionId) => await db.collection("sessions").deleteOne({ sessionId });

module.exports = {
  findUserByUsername,
  findUserBySessionId,
  createSession,
  deleteSession,
};
