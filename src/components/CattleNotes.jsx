import { useCallback, useEffect, useMemo, useState } from "react";
import { Trash2 } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/lib/api.js";
import { todayISO } from "@/lib/format.js";

// Day keys come from the server as YYYY-MM-DD; show them as a readable date.
const dayLabel = (key) =>
  new Date(`${key}T00:00:00`).toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short", year: "numeric" });

// Daily notes for one cattle: type any record (vaccination, disease, treatment...) against a date.
// Notes are shown under their date, newest day first.
export default function CattleNotes({ animalId }) {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [date, setDate] = useState(todayISO());
  const [text, setText] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(
    () =>
      api(`/animals/${animalId}/notes`)
        .then((data) => setNotes(data.notes))
        .catch((err) => setError(err.message)),
    [animalId]
  );

  useEffect(() => {
    setLoading(true);
    setError("");
    load().finally(() => setLoading(false));
  }, [load]);

  // Notes grouped by date, keeping the server's order (newest day first).
  const days = useMemo(() => {
    const byDay = new Map();
    for (const note of notes) {
      if (!byDay.has(note.date)) byDay.set(note.date, []);
      byDay.get(note.date).push(note);
    }
    return [...byDay.entries()];
  }, [notes]);

  async function save(e) {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      await api(`/animals/${animalId}/notes`, { method: "POST", body: { date, text: text.trim() } });
      setText("");
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function remove(note) {
    setError("");
    try {
      await api(`/animals/${animalId}/notes/${note._id}`, { method: "DELETE" });
      setNotes((list) => list.filter((n) => n._id !== note._id));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg text-brand">Daily notes</CardTitle>
        <CardDescription>
          Record vaccinations, diseases, treatments or anything else on the day it happened.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <form onSubmit={save} className="grid gap-3 sm:grid-cols-[auto_1fr_auto] sm:items-end">
          <div className="space-y-1">
            <Label htmlFor="note-date">Date</Label>
            <Input
              id="note-date"
              type="date"
              required
              max={todayISO()}
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="note-text">Note</Label>
            <Textarea
              id="note-text"
              rows={2}
              maxLength={1000}
              placeholder="e.g. Vaccinated against FMD, 2 ml"
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
          </div>
          <Button type="submit" disabled={saving || !text.trim() || !date}>
            {saving ? "Saving..." : "Add note"}
          </Button>
        </form>

        {loading ? (
          <p className="text-sm text-muted-foreground">Loading...</p>
        ) : days.length === 0 ? (
          <p className="text-sm text-muted-foreground">No notes yet. Add the first one above.</p>
        ) : (
          <div className="space-y-5">
            {days.map(([day, items]) => (
              <div key={day} className="space-y-2">
                <h4 className="text-sm font-semibold text-brand">{dayLabel(day)}</h4>
                <ul className="space-y-2">
                  {items.map((note) => (
                    <li
                      key={note._id}
                      className="flex items-start justify-between gap-3 rounded-lg border bg-muted/40 p-3 text-sm"
                    >
                      <p className="whitespace-pre-line leading-relaxed">{note.text}</p>
                      <Button size="icon-sm" variant="ghost" aria-label="Delete note" onClick={() => remove(note)}>
                        <Trash2 />
                      </Button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
