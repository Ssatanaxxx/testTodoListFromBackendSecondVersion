const PREFIX = "http://localhost:3000/dashboard";

const req = (url, options = {}) => {
  const { body } = options;

  return fetch((PREFIX + url).replace(/\/\/$/, ""), {
    ...options,
    body: body ? JSON.stringify(body) : null,
    headers: {
      ...options.headers,
      ...(body
        ? {
            "Content-Type": "application/json",
          }
        : null),
    },
  }).then((res) =>
    res.ok
      ? res.json()
      : res.text().then((message) => {
          throw new Error(message);
        }),
  );
};

export const getNotes = async ({ age, search, page } = {}) => {
  return await req(`/all?age=${age}&search=${search}&page=${page}`, {
    method: "GET",
  });
};

export const createNote = async (title, text) => {
  return await req("/create", {
    method: "POST",
    body: { title, text },
  });
};

export const getNote = async (id) => {
  return await req(`/${id}`, {
    method: "GET",
  });
};

export const archiveNote = async (id) => {
  return await req("/archive", {
    method: "PATCH",
    body: { id },
  });
};

export const unarchiveNote = async (id) => {
  return await req("/unarchive", {
    method: "PATCH",
    body: { id },
  });
};

export const editNote = async (id, title, text) => {
  return await req("/edit", {
    method: "PATCH",
    body: { id, title, text },
  });
};

export const deleteNote = async (id) => {
  return await req(`/${id}`, {
    method: "DELETE",
  });
};

export const deleteAllArchived = async () => {
  return await req("/", {
    method: "DELETE",
  });
};

export const notePdfUrl = (id) => {};
