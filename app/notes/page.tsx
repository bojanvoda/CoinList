"use client"

import { useCallback, useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Loader2, Pencil, Plus, Trash2 } from "lucide-react"

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000"

type Note = {
  id: number
  title: string
  content: string
  createdAt: string
  updatedAt: string
}

export default function NotesPage() {
  const [notes, setNotes] = useState<Note[]>([])
  const [title, setTitle] = useState("")
  const [content, setContent] = useState("")
  const [editingId, setEditingId] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const loadNotes = useCallback(async () => {
    setLoading(true)
    setError(null)

    try {
      const response = await fetch(`${API_BASE}/notes`)
      if (!response.ok) {
        throw new Error("Failed to load notes")
      }

      const data = await response.json()
      setNotes(data.notes ?? [])
    } catch {
      setError(`Could not reach the API at ${API_BASE}. Start the backend with: npm run backend`)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadNotes()
  }, [loadNotes])

  const resetForm = () => {
    setTitle("")
    setContent("")
    setEditingId(null)
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()

    if (!title.trim() || !content.trim()) {
      setError("Title and content are required")
      return
    }

    setSubmitting(true)
    setError(null)

    try {
      const isEditing = editingId !== null
      const response = await fetch(`${API_BASE}/notes${isEditing ? `/${editingId}` : ""}`, {
        method: isEditing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: title.trim(), content: content.trim() }),
      })

      if (!response.ok) {
        const data = await response.json().catch(() => ({}))
        throw new Error(data.message || "Request failed")
      }

      resetForm()
      await loadNotes()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong")
    } finally {
      setSubmitting(false)
    }
  }

  const handleEdit = (note: Note) => {
    setEditingId(note.id)
    setTitle(note.title)
    setContent(note.content)
    setError(null)
  }

  const handleDelete = async (id: number) => {
    setSubmitting(true)
    setError(null)

    try {
      const response = await fetch(`${API_BASE}/notes/${id}`, { method: "DELETE" })
      if (!response.ok) {
        throw new Error("Failed to delete note")
      }

      if (editingId === id) {
        resetForm()
      }

      await loadNotes()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="container mx-auto max-w-3xl px-4 py-8 animate-fade-in">
      <h1 className="page-title">Notes API</h1>
      <p className="text-lightblue-700 mb-8">
        Simple CRUD demo backed by the Express API at <code className="text-sm">{API_BASE}/notes</code>.
      </p>

      <div className="action-card mb-8">
        <h2 className="text-xl font-semibold mb-4 text-lightblue-900">
          {editingId ? "Edit Note" : "Create Note"}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="note-title" className="block text-sm font-medium mb-2 text-lightblue-900">
              Title
            </label>
            <Input
              id="note-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Note title"
            />
          </div>

          <div>
            <label htmlFor="note-content" className="block text-sm font-medium mb-2 text-lightblue-900">
              Content
            </label>
            <Textarea
              id="note-content"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Note content"
              rows={4}
            />
          </div>

          <div className="flex gap-3">
            <Button type="submit" disabled={submitting} className="primary-button">
              {submitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : editingId ? (
                "Update Note"
              ) : (
                <>
                  <Plus className="mr-2 h-4 w-4" />
                  Create Note
                </>
              )}
            </Button>

            {editingId && (
              <Button type="button" variant="outline" onClick={resetForm} disabled={submitting}>
                Cancel
              </Button>
            )}
          </div>
        </form>
      </div>

      {error && (
        <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="action-card">
        <h2 className="text-xl font-semibold mb-4 text-lightblue-900">All Notes</h2>

        {loading ? (
          <div className="flex items-center text-lightblue-700">
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Loading notes...
          </div>
        ) : notes.length === 0 ? (
          <p className="text-lightblue-700">No notes yet. Create one above or use the API directly.</p>
        ) : (
          <ul className="space-y-4">
            {notes.map((note) => (
              <li key={note.id} className="rounded-lg border border-lightblue-200 bg-white p-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="font-semibold text-lightblue-900">{note.title}</h3>
                    <p className="mt-2 text-lightblue-700 whitespace-pre-wrap">{note.content}</p>
                    <p className="mt-3 text-xs text-lightblue-500">
                      ID {note.id} · Updated {new Date(note.updatedAt).toLocaleString()}
                    </p>
                  </div>

                  <div className="flex shrink-0 gap-2">
                    <Button
                      type="button"
                      size="icon"
                      variant="outline"
                      onClick={() => handleEdit(note)}
                      disabled={submitting}
                      aria-label={`Edit note ${note.id}`}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      type="button"
                      size="icon"
                      variant="outline"
                      onClick={() => handleDelete(note.id)}
                      disabled={submitting}
                      aria-label={`Delete note ${note.id}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
