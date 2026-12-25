import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "About",
  description: "Who’s behind KakiLima, and why a bus commuter from Shah Alam is writing a plan for Malaysian streets.",
};

export default function AboutPage() {
  return (
    <div className="shell pt-12 pb-24">
      <h1 className="max-w-3xl text-h1">I want to cross the road and feel safe, not lucky</h1>
      <div className="mt-8 grid max-w-2xl gap-5 text-lead">
        <p>I’m Alif Najmi. I take the bus from Section 13, Shah Alam, and most of what’s on this site started as something I saw on the way.</p>
        <p>
          A <strong>kaki lima</strong> is the five-foot walkway in front of Malaysian shophouses: covered, shared, and meant for people on foot. Too often it’s
          broken, blocked or missing. That’s where the name comes from.
        </p>
        <p>
          <strong>Jalan Kita</strong> (“our street”) is <Link href="/jalan-kita" className="link">the plan</Link>: what I’d change by 2036, what it costs, and the
          sources behind it. Around it are <Link href="/ideas" className="link">the ideas</Link> it connects to,{" "}
          <Link href="/oku-safety" className="link">one trip without a single step</Link>, and <Link href="/people" className="link">the people</Link> who were
          already pushing for this.
        </p>
        <p>I’m not a politician yet. The <Link href="/jalan-kita#me" className="link">plan ends with what I’ll do</Link>, year by year, so you can hold me to it.</p>
      </div>
      <blockquote className="mt-14 max-w-3xl font-display text-h2 leading-tight font-bold">
        “In the end, when you die, you don’t bring your wealth with you. People remember you for the good you built for others.”
      </blockquote>
      <p className="mt-3 text-muted">Written November 2026</p>
    </div>
  );
}
