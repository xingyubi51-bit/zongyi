import { useState } from "react";
import { chapters, downloadText, fullScript } from "../data";
import { ScriptText } from "./ScriptText";
import { cn } from "../utils/cn";

export function ChapterReader() {
  const [idx, setIdx] = useState(0);
  const ch = chapters[idx];
  if (!ch) return null;

  const go = (n: number) => {
    setIdx(n);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
      {/* 章节目录 */}
      <aside className="lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-semibold tracking-wider text-zinc-400">全部章节 · {chapters.length}</h3>
          <button
            onClick={() => downloadText(fullScript.fileName, fullScript.text)}
            className="rounded-md bg-red-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-red-500"
          >
            下载全稿合集
          </button>
        </div>
        <select
          value={idx}
          onChange={(e) => go(Number(e.target.value))}
          className="mb-2 w-full rounded-lg border border-zinc-700 bg-zinc-900 p-2.5 text-sm text-zinc-100 lg:hidden"
        >
          {chapters.map((c, i) => (
            <option key={c.no} value={i}>
              第{String(c.no).padStart(2, "0")}章 · {c.title}
            </option>
          ))}
        </select>
        <ul className="hidden space-y-1 lg:block">
          {chapters.map((c, i) => (
            <li key={c.no}>
              <button
                onClick={() => go(i)}
                className={cn(
                  "flex w-full gap-3 rounded-lg px-3 py-2 text-left text-[13px] leading-snug transition",
                  i === idx ? "bg-red-600/90 text-white" : "text-zinc-400 hover:bg-zinc-800/80 hover:text-zinc-100"
                )}
              >
                <span className="font-mono text-xs opacity-70">{String(c.no).padStart(2, "0")}</span>
                <span>{c.title}</span>
              </button>
            </li>
          ))}
        </ul>
      </aside>

      {/* 正文 */}
      <article className="min-w-0 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5 sm:p-8">
        <div className="mb-1 font-mono text-xs tracking-widest text-red-400">
          CHAPTER {String(ch.no).padStart(2, "0")} / {chapters.length}
        </div>
        <h2 className="text-2xl font-black leading-tight text-white sm:text-3xl">{ch.title}</h2>
        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-full bg-zinc-800 px-3 py-1 text-zinc-300">{ch.duration}</span>
          <button
            onClick={() => downloadText(ch.fileName, ch.text)}
            className="rounded-full bg-white px-3 py-1 font-semibold text-zinc-900 transition hover:bg-zinc-200"
          >
            下载本章 TXT
          </button>
        </div>

        {ch.punch && (
          <div className="mt-5 rounded-xl border border-red-500/40 bg-red-500/10 p-4">
            <div className="text-xs font-bold tracking-widest text-red-400">本章爆点</div>
            <p className="mt-1 text-[15px] leading-relaxed text-red-50">{ch.punch}</p>
          </div>
        )}

        {ch.hook && (
          <section className="mt-5 rounded-xl border border-amber-400/40 bg-amber-400/5 p-4 sm:p-5">
            <div className="mb-2 flex items-center gap-2 text-xs font-bold tracking-widest text-amber-300">
              <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-amber-300" />
              片头钩子 · 前几秒重点
            </div>
            <ScriptText text={ch.hook.replace(/^【片头钩子[^\n]*\n/, "")} />
          </section>
        )}

        <div className="mt-6">
          <ScriptText text={ch.body.replace(/^【正文】\n?/, "")} />
        </div>

        <div className="mt-10 flex items-center justify-between border-t border-zinc-800 pt-5">
          <button
            disabled={idx === 0}
            onClick={() => go(idx - 1)}
            className="rounded-lg border border-zinc-700 px-4 py-2 text-sm text-zinc-200 transition enabled:hover:bg-zinc-800 disabled:opacity-30"
          >
            ← 上一章
          </button>
          <span className="text-xs text-zinc-500">
            {idx + 1} / {chapters.length}
          </span>
          <button
            disabled={idx === chapters.length - 1}
            onClick={() => go(idx + 1)}
            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition enabled:hover:bg-red-500 disabled:opacity-30"
          >
            下一章 →
          </button>
        </div>
      </article>
    </div>
  );
}
