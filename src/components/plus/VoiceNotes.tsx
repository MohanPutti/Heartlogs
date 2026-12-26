"use client";

import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { Mic, Square, Trash2 } from "lucide-react";
import { usePlus } from "./usePlus";

const MAX_SECONDS = 5 * 60;

export function VoiceNotes({ entryId, editable = false }: { entryId: string; editable?: boolean }) {
  const plus = usePlus();
  const [notes, setNotes] = useState<{ id: string; url: string }[]>([]);
  const [recording, setRecording] = useState(false);
  const [saving, setSaving] = useState(false);
  const recorder = useRef<MediaRecorder | null>(null);

  const load = () =>
    fetch(`/api/entries/${entryId}/audio`)
      .then((r) => (r.ok ? r.json() : { notes: [] }))
      .then((d) => setNotes(d.notes));

  useEffect(() => {
    load();
    // Leaving the page stops the microphone and still saves the recording.
    return () => {
      if (recorder.current?.state === "recording") recorder.current.stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entryId]);

  async function start() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const media = new MediaRecorder(stream, { audioBitsPerSecond: 64000 });
      const chunks: Blob[] = [];
      const limit = setTimeout(() => media.state === "recording" && media.stop(), MAX_SECONDS * 1000);
      media.ondataavailable = (e) => chunks.push(e.data);
      media.onstop = async () => {
        clearTimeout(limit);
        stream.getTracks().forEach((t) => t.stop());
        setRecording(false);
        setSaving(true);
        const body = new FormData();
        body.append("file", new File([new Blob(chunks, { type: media.mimeType })], "note", { type: media.mimeType }));
        const res = await fetch(`/api/entries/${entryId}/audio`, { method: "POST", body });
        if (!res.ok) toast.error((await res.json().catch(() => null))?.error ?? "Could not save the recording");
        setSaving(false);
        load();
      };
      recorder.current = media;
      media.start();
      setRecording(true);
    } catch {
      toast.error("Could not use the microphone");
    }
  }

  async function remove(id: string) {
    if (!window.confirm("Delete this voice note?")) return;
    await fetch(`/api/entries/${entryId}/audio?noteId=${id}`, { method: "DELETE" });
    load();
  }

  const canRecord = editable && plus;
  if (!canRecord && !notes.length) return null;

  return (
    <div className="flex items-center gap-3 flex-wrap py-2">
      {canRecord && (
        <button type="button" onClick={recording ? () => recorder.current?.stop() : start} disabled={saving}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border text-[var(--text-secondary)] disabled:opacity-60"
          style={{ borderColor: "var(--border)" }}>
          {recording ? <Square size={13} className="text-red-500" /> : <Mic size={13} />}
          {recording ? "Stop recording" : saving ? "Saving…" : "Voice note"}
        </button>
      )}
      {notes.map((note) => (
        <span key={note.id} className="flex items-center gap-1">
          <audio controls preload="metadata" src={note.url} className="h-8" />
          {editable && (
            <button type="button" onClick={() => remove(note.id)} aria-label="Delete voice note" className="text-[var(--text-muted)]">
              <Trash2 size={13} />
            </button>
          )}
        </span>
      ))}
    </div>
  );
}
