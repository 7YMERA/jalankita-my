"use client";

import { useState } from "react";
import { quiz } from "@/content/crash-course";
import { buttonVariants } from "./ui/button";

export default function Quiz() {
  const [picks, setPicks] = useState<Record<number, boolean>>({});
  const done = Object.keys(picks).length;
  const right = quiz.filter((q, i) => picks[i] === q.answer).length;
  return (
    <>
      <ol className="mt-10 grid gap-x-12 lg:grid-cols-2">
        {quiz.map((q, i) => {
          const pick = picks[i];
          return (
            <li key={q.text} className="edge border-x-0 border-b-0 border-border py-6">
              <h3 id={`q${i}`} className="text-h3">
                {q.text}
              </h3>
              {pick === undefined ? (
                <div role="group" aria-labelledby={`q${i}`} className="mt-4 flex gap-3">
                  {[true, false].map((v) => (
                    <button key={String(v)} type="button" className={buttonVariants()} onClick={() => setPicks((p) => ({ ...p, [i]: v }))}>
                      {v ? "True" : "False"}
                    </button>
                  ))}
                </div>
              ) : (
                <div role="status" ref={(el) => el?.focus({ preventScroll: true })} tabIndex={-1} className="mt-3 outline-none">
                  <p>
                    <strong>
                      {pick === q.answer ? "You got it." : "Not quite."} It’s {q.answer ? "true" : "false"}.
                    </strong>{" "}
                    {q.why}
                  </p>
                  <p className="flex flex-wrap gap-x-5 text-small">
                    {q.sources.map((s) => (
                      <a key={s.href} href={s.href} target="_blank" rel="noopener noreferrer" className="link inline-flex min-h-11 items-center">
                        {s.name}
                        <span className="sr-only"> (opens in a new tab)</span>
                      </a>
                    ))}
                  </p>
                </div>
              )}
            </li>
          );
        })}
      </ol>
      <p aria-live="polite" className="mt-6 min-h-12 font-display text-h3 font-extrabold">
        {done === quiz.length && (
          <>
            {right} out of {quiz.length}. {right === quiz.length ? "Now go explain it to your uncle." : "That’s more than most people know. Now go explain it to your uncle."}
          </>
        )}
      </p>
    </>
  );
}
