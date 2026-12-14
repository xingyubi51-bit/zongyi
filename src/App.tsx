import { useState } from "react";
import { ChapterReader } from "./components/ChapterReader";
import { CoverStudio } from "./components/CoverStudio";
import { ScriptText } from "./components/ScriptText";
import { chapters, covers, downloadText, fullScript, plan } from "./data";
import { cn } from "./utils/cn";

type Tab = "chapters" | "plan" | "cover" | "files";

const TABS: { id: Tab; label: string }[] = [
  { id: "chapters", label: "章节稿 · 23章" },
  { id: "plan", label: "标题 & 前15秒钩子" },
  { id: "cover", label: "写实封面" },
  { id: "files", label: "导出文件清单" },
];

export default function App() {
  const [tab, setTab] = useState<Tab>("chapters");
  const heroCover = covers[0];

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100" style={{ fontFamily: '"Noto Sans SC","PingFang SC","Microsoft YaHei",system-ui,sans-serif' }}>
      {/* Hero */}
      <header className="relative isolate overflow-hidden border-b border-zinc-800">
        {heroCover && (
          <img src={heroCover.url} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover opacity-60" />
        )}
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-zinc-950 via-zinc-950/80 to-zinc-950/20" />
        <div className="absolute inset-x-0 bottom-0 -z-10 h-24 bg-gradient-to-t from-zinc-950 to-transparent" />
        <div className="mx-auto max-w-7xl px-5 pb-10 pt-12 sm:pt-16">
          <span className="inline-block rounded bg-red-600 px-3 py-1 text-xs font-bold tracking-widest text-white">
            德国系列 · 改稿版
          </span>
          <h1 className="mt-4 max-w-3xl text-3xl font-black leading-tight text-white sm:text-5xl">
            36天灭一国，
            <span className="text-red-500">德军却差点翻车？</span>
          </h1>
          <p className="mt-3 max-w-2xl text-base text-zinc-300 sm:text-lg">
            《波兰战役：边打边学的闪电战》——重写标题、前15秒钩子、23 章口播稿，并配套写实风格封面。
          </p>
          <div className="mt-6 flex flex-wrap gap-6 text-sm">
            {[
              [String(chapters.length), "章节稿"],
              ["5", "套开头钩子"],
              [String(covers.length), "张写实封面"],
              ["约5.2万", "字"],
            ].map(([n, l]) => (
              <div key={l}>
                <div className="text-2xl font-black text-white">{n}</div>
                <div className="text-xs text-zinc-400">{l}</div>
              </div>
            ))}
          </div>
        </div>
      </header>

      {/* Tabs */}
      <nav className="sticky top-0 z-20 border-b border-zinc-800 bg-zinc-950/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-3 py-2">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={cn(
                "whitespace-nowrap rounded-lg px-4 py-2 text-sm font-semibold transition",
                tab === t.id ? "bg-red-600 text-white" : "text-zinc-400 hover:bg-zinc-800 hover:text-white"
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
      </nav>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-5">
        {tab === "chapters" && <ChapterReader />}

        {tab === "plan" && (
          <div className="mx-auto max-w-4xl rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5 sm:p-8">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-2xl font-black text-white">爆点方案：标题 · 封面 · 前15秒钩子</h2>
              <button
                onClick={() => downloadText(plan.fileName, plan.text)}
                className="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-zinc-900 hover:bg-zinc-200"
              >
                下载 TXT
              </button>
            </div>
            <ScriptText text={plan.text} />
          </div>
        )}

        {tab === "cover" && <CoverStudio />}

        {tab === "files" && (
          <div className="mx-auto max-w-4xl space-y-6">
            <div className="rounded-2xl border border-red-500/40 bg-red-500/10 p-5">
              <h2 className="text-xl font-black text-white">本次改稿与封面都在源码里</h2>
              <p className="mt-2 text-sm leading-relaxed text-red-50/90">
                点右上角“下载源码”，解压后打开项目根目录的 <code className="rounded bg-black/40 px-1.5 py-0.5">导出成品/</code>{" "}
                文件夹即可看到全部内容。这些是纯文本和图片，不用运行网页也能直接用。
              </p>
            </div>

            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5 font-mono text-[13px] leading-7 text-zinc-300">
              <div className="text-white">导出成品/</div>
              <div className="pl-4">
                <div>├─ {plan.fileName}</div>
                <div>├─ {fullScript.fileName}</div>
                <div>├─ 封面/</div>
                {covers.map((c) => (
                  <div key={c.fileName} className="pl-8 text-zinc-400">
                    ├─ {c.fileName}
                  </div>
                ))}
                <div>└─ 章节/</div>
                {chapters.map((c) => (
                  <div key={c.no} className="pl-8 text-zinc-400">
                    ├─ {c.fileName}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      <footer className="border-t border-zinc-800 py-6 text-center text-xs text-zinc-500">
        改稿基于仓库《波兰战役_边打边学的闪电战_解说稿》· 数字均带“约/常见口径”，发布前请交叉核对
      </footer>
    </div>
  );
}
