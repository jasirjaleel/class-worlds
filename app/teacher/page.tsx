"use client";

import Link from "next/link";
import { useState } from "react";
import { signOutAction } from "@/app/auth-actions";
import { ArrowLeft, Close, SoundOn } from "@/components/Icons";
import { SOUNDS, previewSound, type SoundName } from "@/game/engine/sound";
import { addStudents, createClass, deleteClass, removeStudent, startFresh, updateSettings } from "@/lib/store";
import { useClassroom } from "@/lib/useClassroom";
import { useCurrentClass } from "@/lib/useCurrentClass";

export default function Teacher() {
  const current = useCurrentClass();
  const [adding, setAdding] = useState(false);

  if (current.loading) return <main className="min-h-dvh bg-bg" />;

  const onCreated = async (id: string) => {
    current.select(id);
    await current.reload();
    setAdding(false);
  };

  return (
    <main className="mx-auto min-h-dvh max-w-2xl px-4 py-8 sm:py-12">
      <header className="cw-rise mb-8 flex items-start justify-between gap-4">
        <div>
          <p className="cw-eyebrow">Teacher</p>
          <h1 className="cw-title mt-2 text-4xl text-white sm:text-5xl">Your class</h1>
        </div>
        <Link href="/" className="cw-menu-btn !w-auto shrink-0 !py-2 text-sm">
          <ArrowLeft size={16} />
          Menu
        </Link>
      </header>

      {current.classes.length > 0 && !adding ? (
        <section className="cw-panel mb-4 flex flex-wrap items-end gap-3 p-5">
          <label className="min-w-48 flex-1 text-sm font-semibold text-white">
            Class
            <select value={current.classId ?? ""} onChange={(e) => current.select(e.target.value)} className="cw-input mt-1.5">
              {current.classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <button onClick={() => setAdding(true)} className="cw-menu-btn !w-auto !py-2.5 text-sm">
            New class
          </button>
        </section>
      ) : (
        <NewClass first={current.classes.length === 0} onCreated={onCreated} onCancel={() => setAdding(false)} />
      )}

      {current.classId && !adding ? (
        <ClassEditor
          key={current.classId}
          classId={current.classId}
          onRenamed={current.reload}
          onDeleted={current.reload}
        />
      ) : null}

      <section className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
        <form action={signOutAction}>
          <button type="submit" className="text-muted underline underline-offset-2 hover:text-white">
            Sign out
          </button>
        </form>
        <Link href="/change-password" className="text-muted underline underline-offset-2 hover:text-white">
          Change password
        </Link>
        <Link href="/privacy" className="text-muted underline underline-offset-2 hover:text-white">
          Privacy
        </Link>
      </section>
    </main>
  );
}

function NewClass({ first, onCreated, onCancel }: { first: boolean; onCreated: (id: string) => Promise<void>; onCancel: () => void }) {
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setError(null);
    try {
      await onCreated((await createClass(name.trim())).id);
    } catch {
      setError("That didn't save. Check your connection and try again.");
    }
  };

  return (
    <form onSubmit={submit} className="cw-panel mb-4 p-5">
      <label htmlFor="new-class" className="cw-heading text-base text-white">
        {first ? "Create your first class" : "New class"}
      </label>
      <div className="mt-2 flex items-start gap-2">
        <input id="new-class" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Grade 3 Falcons" maxLength={60} className="cw-input flex-1" />
        <button type="submit" className="cw-menu-btn cw-menu-btn-primary !w-auto !py-2.5 text-sm">
          Create
        </button>
        {first ? null : (
          <button type="button" onClick={onCancel} className="cw-menu-btn !w-auto !py-2.5 text-sm">
            Cancel
          </button>
        )}
      </div>
      {error ? (
        <p role="alert" className="mt-2 text-sm text-red-300">
          {error}
        </p>
      ) : null}
    </form>
  );
}

function ClassEditor({ classId, onRenamed, onDeleted }: { classId: string; onRenamed: () => Promise<void>; onDeleted: () => Promise<void> }) {
  const classroom = useClassroom(classId);
  const [names, setNames] = useState("");
  const [nameDraft, setNameDraft] = useState<string | null>(null);
  const [freshFailed, setFreshFailed] = useState(false);
  const [playerCount, setPlayerCount] = useState("");
  const [addingPlayers, setAddingPlayers] = useState(false);

  if (!classroom) return null;

  // Accepts one name, or a column pasted from Excel / a comma list
  const submitNames = () => {
    const list = names.split(/[\n,\t]+/).map((n) => n.trim()).filter(Boolean);
    if (!list.length) return;
    addStudents(classId, list);
    setNames("");
  };

  // "Player 1", "Player 2"… carry on after any players already added
  const addPlayers = () => {
    const n = Math.min(60, Math.max(0, Math.floor(Number(playerCount))));
    if (!n || addingPlayers) return;
    const taken = new Set(classroom.students.map((s) => s.name));
    const list: string[] = [];
    for (let i = 1; list.length < n; i++) if (!taken.has(`Player ${i}`)) list.push(`Player ${i}`);
    setAddingPlayers(true);
    addStudents(classId, list)
      .then(() => setPlayerCount(""))
      .catch(() => alert("Couldn't add the players. Check the connection and try again."))
      .finally(() => setAddingPlayers(false));
  };

  return (
    <>
      <section className="cw-panel mb-4 p-5">
        <label className="cw-heading text-base text-white" htmlFor="class-name">
          Class name
        </label>
        <input
          id="class-name"
          value={nameDraft ?? classroom.name}
          onChange={(e) => setNameDraft(e.target.value)}
          onBlur={() => {
            if (nameDraft !== null && nameDraft.trim()) updateSettings(classId, { name: nameDraft.trim() }).then(onRenamed);
            setNameDraft(null);
          }}
          className="cw-input mt-2"
        />
      </section>

      <section className="cw-panel mb-4 p-5">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="cw-heading text-base text-white">Students</h2>
          <span className="text-sm text-muted">{classroom.students.length}</span>
        </div>
        <label htmlFor="new-students" className="mb-3 mt-1 block text-sm text-muted">
          Use nicknames, not real names, unless your school has parents&apos; consent. You can paste a column from Excel.
        </label>
        <div className="mb-4 flex items-start gap-2">
          <textarea
            id="new-students"
            value={names}
            onChange={(e) => setNames(e.target.value)}
            rows={2}
            placeholder="e.g. Falcon, Comet"
            className="cw-input flex-1"
          />
          <button onClick={submitNames} className="cw-menu-btn cw-menu-btn-primary !w-auto !py-2.5 text-sm">
            Add
          </button>
        </div>
        <div className="mb-4 flex flex-wrap items-center gap-2 text-sm text-muted">
          <label htmlFor="player-count">Or add numbered players:</label>
          <input
            id="player-count"
            type="number"
            min={1}
            max={60}
            value={playerCount}
            onChange={(e) => setPlayerCount(e.target.value)}
            placeholder="25"
            className="cw-input !w-20"
          />
          <button onClick={addPlayers} disabled={addingPlayers} className="cw-menu-btn !w-auto !py-2 text-sm disabled:opacity-50">
            Add players
          </button>
          <span className="basis-full text-xs">Keep a paper list of who is which player. It never goes online.</span>
        </div>
        <ul className="flex flex-wrap gap-1.5">
          {classroom.students.map((s) => (
            <li key={s.id} className="flex items-center gap-2 rounded-full border border-line bg-bg/60 py-1 pl-2.5 pr-1.5 text-sm">
              <span className="h-2 w-2 rounded-full" style={{ background: s.color }} />
              {s.name}
              <button
                aria-label={`Remove ${s.name}`}
                onClick={() => removeStudent(classId, s.id)}
                className="rounded-full p-0.5 text-muted transition hover:text-red-300"
              >
                <Close size={14} />
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className="cw-panel mb-4 flex flex-wrap items-center justify-between gap-3 p-5">
        <div className="min-w-48 flex-1">
          <h2 className="cw-heading text-base text-white">Progress</h2>
          <p className="mt-1 text-sm text-muted">Each student&apos;s points this week and last week. Only you can see this.</p>
        </div>
        <Link href="/teacher/progress" className="cw-menu-btn !w-auto !py-2.5 text-sm">
          See progress
        </Link>
      </section>

      <section className="cw-panel mb-4 flex items-start justify-between gap-4 p-5">
        <div>
          <label htmlFor="show-scores" className="cw-heading text-base text-white">
            Show points on the class screen
          </label>
          <p className="mt-1 text-sm text-muted">
            Off keeps each student&apos;s score private, so nobody is shown at the bottom in front of the class. You can always see points on the remote.
          </p>
        </div>
        <input
          id="show-scores"
          type="checkbox"
          checked={classroom.showScores}
          onChange={(e) => updateSettings(classId, { showScores: e.target.checked })}
          className="mt-1 h-5 w-5 shrink-0 accent-[#f4c452]"
        />
      </section>

      <section className="cw-panel mb-4 p-5">
        <h2 className="cw-heading text-base text-white">Preview sounds</h2>
        <p className="mb-3 mt-1 text-sm text-muted">
          Sound effects only, with no music. Turn them on or off with the sound button on the class screen.
        </p>
        <ul className="grid gap-1.5 sm:grid-cols-2">
          {(Object.entries(SOUNDS) as [SoundName, string][]).map(([name, label]) => (
            <li key={name}>
              <button onClick={() => previewSound(name)} className="cw-menu-btn !py-2 text-sm">
                <span>{label}</span>
                <SoundOn size={15} />
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className="cw-panel mb-4 p-5">
        <h2 className="cw-heading text-base text-white">Start fresh</h2>
        <p className="mb-3 mt-1 text-sm text-muted">
          Puts every student back to zero in every world, for a new term or a new start. Students stay, and Progress keeps all their points.
        </p>
        <button
          onClick={async () => {
            if (!confirm(`Start ${classroom.name} from zero in every world? Progress keeps their points, but this can't be undone.`)) return;
            setFreshFailed(false);
            await startFresh(classId).catch(() => setFreshFailed(true));
          }}
          className="cw-menu-btn !w-auto !py-2.5 text-sm"
        >
          Start fresh
        </button>
        {freshFailed ? (
          <p role="alert" className="mt-2 text-sm text-red-300">
            That didn&apos;t save. Check your connection and try again.
          </p>
        ) : null}
      </section>

      <section className="rounded-2xl border border-line p-5">
        <h2 className="cw-heading text-base text-white">Delete this class</h2>
        <p className="mb-3 mt-1 text-sm text-muted">Permanently removes the class, its students and all their points.</p>
        <button
          onClick={async () => {
            if (!confirm(`Delete ${classroom.name}, its students and all their points? This can't be undone.`)) return;
            await deleteClass(classId);
            await onDeleted();
          }}
          className="rounded-xl border border-red-300/30 px-4 py-2 text-sm font-semibold text-red-300 transition hover:bg-red-400/10"
        >
          Delete class
        </button>
      </section>
    </>
  );
}
