const notes = [];
let nextId = 1;

exports.createNote = (req, res) => {
  const { title, content } = req.body;

  if (!title || !content) {
    return res.status(400).json({
      success: false,
      message: "title and content are required",
    });
  }

  const note = {
    id: nextId++,
    title,
    content,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  notes.push(note);
  console.log(`[notes] created note ${note.id}`);

  res.status(201).json({ success: true, note });
};

exports.getAllNotes = (req, res) => {
  res.status(200).json({ success: true, count: notes.length, notes });
};

const parseNoteId = (rawId) => {
  const id = parseInt(rawId, 10);
  if (Number.isNaN(id) || id < 1) {
    return null;
  }
  return id;
};

exports.getNoteById = (req, res) => {
  const id = parseNoteId(req.params.id);
  if (id === null) {
    return res.status(400).json({ success: false, message: "Invalid note ID" });
  }

  const note = notes.find((n) => n.id === id);

  if (!note) {
    return res.status(404).json({ success: false, message: "Note not found" });
  }

  res.status(200).json({ success: true, note });
};

exports.updateNote = (req, res) => {
  const id = parseNoteId(req.params.id);
  if (id === null) {
    return res.status(400).json({ success: false, message: "Invalid note ID" });
  }

  const note = notes.find((n) => n.id === id);

  if (!note) {
    return res.status(404).json({ success: false, message: "Note not found" });
  }

  const { title, content } = req.body;
  if (title !== undefined) note.title = title;
  if (content !== undefined) note.content = content;
  note.updatedAt = new Date().toISOString();

  console.log(`[notes] updated note ${note.id}`);
  res.status(200).json({ success: true, note });
};

exports.deleteNote = (req, res) => {
  const id = parseNoteId(req.params.id);
  if (id === null) {
    return res.status(400).json({ success: false, message: "Invalid note ID" });
  }

  const index = notes.findIndex((n) => n.id === id);

  if (index === -1) {
    return res.status(404).json({ success: false, message: "Note not found" });
  }

  const [deleted] = notes.splice(index, 1);
  console.log(`[notes] deleted note ${deleted.id}`);

  res.status(200).json({ success: true, message: "Note deleted", note: deleted });
};
