"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { ArrowRight } from "@/components/Icons";
import { startMenuBackdrop } from "@/game/scenes/menuBackdrop";
import { WORLDS } from "@/game/worlds/registry";
import { DEMO_CLASS_ID } from "@/lib/demoClass";
import { REASONS } from "@/lib/reasons";

const PERIOD = { day: "Every day", week: "Every week", term: "All term" };

const STEPS = [
  { title: "Open your class on the big screen", text: "Pick one of six worlds. Every student has their own part of it, and the whole class shares one goal." },
  { title: "Give points from your phone", text: "Tap a student and say why: homework, reading, hard work, kindness or helping. No student devices needed." },
  { title: "Watch the world grow", text: "The point lands on the big screen in seconds. The student's part grows, and the class moves closer to its goal together." },
];

const SAFE = [
  { title: "Nicknames only", text: "Use nicknames or player numbers. Who is behind each one stays with the teacher, on paper." },
  { title: "No student accounts", text: "Students never sign in, never type anything and never use a device." },
  { title: "No ads, no tracking", text: "Nothing is sold and nothing is shown to students except their class world." },
  { title: "Teachers only", text: "Only invited teachers can sign in, and each teacher sees only their own classes." },
];

/** The home page for visitors who aren't signed in. */
export default function Landing() {
  const backdrop = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!backdrop.current) return;
    return startMenuBackdrop(backdrop.current, false);
  }, []);

  return (
    <main className="relative w-full overflow-x-hidden">
      {/* Hero */}
      <section className="relative flex min-h-[92dvh] flex-col">
        <div ref={backdrop} aria-hidden="true" className="absolute inset-x-0 top-0 h-72 lg:bottom-0 lg:left-[32%] lg:h-auto" />
        <div className="pointer-events-none absolute inset-x-0 top-40 h-36 bg-gradient-to-b from-transparent via-bg/70 to-bg lg:hidden" />
        <div className="pointer-events-none absolute inset-y-0 left-[32%] hidden w-[26%] bg-gradient-to-r from-bg to-transparent lg:block" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 hidden h-40 bg-gradient-to-t from-bg to-transparent lg:block" />

        <header className="relative z-10 flex items-center justify-between px-4 py-4 sm:px-8 lg:px-12">
          <span className="cw-heading text-lg text-white">Class Worlds</span>
          <Link href="/sign-in" className="cw-control">
            Teacher sign in
          </Link>
        </header>

        <div className="relative z-10 flex flex-1 flex-col justify-center gap-7 px-4 pb-10 pt-48 sm:px-8 lg:max-w-[34rem] lg:px-12 lg:py-10">
          <div className="cw-rise">
            <p className="cw-eyebrow">For UAE classrooms</p>
            <h1 className="cw-title cw-hero-title mt-3 text-[2.6rem] text-white sm:text-6xl xl:text-7xl">
              Reward your class. Watch their world grow.
            </h1>
            <p className="mt-4 max-w-md text-base leading-snug sm:text-lg text-text/90">
              Give points from your phone for homework, reading and kindness. Your class sees their blocky 3D world grow on the big screen, and works toward one goal together.
            </p>
          </div>
          <div className="cw-rise flex flex-col gap-2 sm:max-w-sm" style={{ animationDelay: "90ms" }}>
            <Link href={`/play/${DEMO_CLASS_ID}`} className="cw-menu-btn cw-menu-btn-primary">
              <span>Try the demo</span>
              <span className="flex items-center gap-2 text-sm font-semibold">
                No sign-up
                <ArrowRight size={18} />
              </span>
            </Link>
            <p className="px-1 text-xs text-muted">Opens a made-up class. Use the Remote button to give points.</p>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section aria-labelledby="how" className="relative z-10 px-4 py-14 sm:px-8 lg:px-12">
        <p className="cw-eyebrow">How it works</p>
        <h2 id="how" className="cw-title mt-2 text-3xl text-white sm:text-4xl">
          Three steps, one lesson
        </h2>
        <ol className="mt-8 grid gap-4 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s.title} className="cw-panel p-5">
              <span className="cw-title text-3xl text-gold">{i + 1}</span>
              <h3 className="cw-heading mt-3 text-lg text-white">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-text/80">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Worlds */}
      <section aria-labelledby="worlds" className="relative z-10 px-4 py-14 sm:px-8 lg:px-12">
        <p className="cw-eyebrow">Six worlds</p>
        <h2 id="worlds" className="cw-title mt-2 text-3xl text-white sm:text-4xl">
          One game, a world for every class
        </h2>
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {WORLDS.map((w) => (
            <li key={w.id} className="cw-panel overflow-hidden">
              <div className="relative aspect-[16/9]">
                <Image src={`/worlds/${w.id}.jpg`} alt={`${w.name} on the class screen`} fill sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="object-cover" />
              </div>
              <div className="p-4">
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="cw-heading text-lg text-white">{w.name}</h3>
                  <span className="shrink-0 text-xs font-semibold text-gold">{PERIOD[w.reset]}</span>
                </div>
                <p className="mt-1 text-sm leading-snug text-text/80">{w.tagline}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* Why it works */}
      <section aria-labelledby="why" className="relative z-10 px-4 py-14 sm:px-8 lg:px-12">
        <div className="grid gap-8 lg:grid-cols-2">
          <div>
            <p className="cw-eyebrow">Why it works</p>
            <h2 id="why" className="cw-title mt-2 text-3xl text-white sm:text-4xl">
              Praise the effort, share the goal
            </h2>
            <p className="mt-4 max-w-lg leading-relaxed text-text/85">
              Every point says what it was for, so students hear praise for their effort, not just a number. The class works toward one shared goal, so helping each other pays off. Weekly worlds start fresh each Monday, so a slow week never leaves anyone behind for long.
            </p>
          </div>
          <div className="cw-panel p-5">
            <p className="text-sm font-semibold text-white">Teachers reward</p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {Object.values(REASONS).map((r) => (
                <li key={r.button} className="cw-chip">
                  {r.button}
                </li>
              ))}
            </ul>
            <p className="mt-5 text-sm font-semibold text-white">Teachers can also</p>
            <ul className="mt-2 space-y-1.5 text-sm text-text/80">
              <li>See each student&apos;s points this week, last week and in total</li>
              <li>Undo a point given by mistake</li>
              <li>Start the class fresh at any time</li>
              <li>Switch worlds whenever they like</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Safety */}
      <section aria-labelledby="safe" className="relative z-10 px-4 py-14 sm:px-8 lg:px-12">
        <p className="cw-eyebrow">Built for schools</p>
        <h2 id="safe" className="cw-title mt-2 text-3xl text-white sm:text-4xl">
          Safe for children by design
        </h2>
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SAFE.map((s) => (
            <li key={s.title} className="cw-panel p-5">
              <h3 className="cw-heading text-base text-white">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-text/80">{s.text}</p>
            </li>
          ))}
        </ul>
        <p className="mt-5 text-sm text-muted">
          Class data is stored in Frankfurt, Germany. Sound effects only, no music.{" "}
          <Link href="/privacy" className="underline underline-offset-2 hover:text-white">
            Read the privacy page
          </Link>
        </p>
      </section>

      {/* Closing */}
      <section className="relative z-10 px-4 pb-16 pt-6 sm:px-8 lg:px-12">
        <div className="cw-panel flex flex-col items-start gap-5 p-6 sm:p-8 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="cw-title text-2xl text-white sm:text-3xl">See it with your own eyes</h2>
            <p className="mt-2 max-w-lg text-text/85">The demo takes a minute. Open it on a laptop, then try the remote in a second tab.</p>
          </div>
          <Link href={`/play/${DEMO_CLASS_ID}`} className="cw-menu-btn cw-menu-btn-primary !w-auto shrink-0 gap-6">
            <span>Try the demo</span>
            <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      <footer className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-6 text-xs text-muted sm:px-8 lg:px-12">
        <span>Class Worlds</span>
        <nav className="flex gap-4" aria-label="Footer">
          <Link href={`/play/${DEMO_CLASS_ID}`} className="hover:text-white">
            Demo
          </Link>
          <Link href="/sign-in" className="hover:text-white">
            Teacher sign in
          </Link>
          <Link href="/privacy" className="hover:text-white">
            Privacy
          </Link>
        </nav>
      </footer>
    </main>
  );
}
