import { cn } from "../utils/cn";

// 把口播稿按行渲染：画面/音效提示弱化，标签行突出，旁白正常显示。
export function ScriptText({ text, className }: { text: string; className?: string }) {
  const lines = text.split("\n");
  return (
    <div className={cn("space-y-1.5 leading-relaxed", className)}>
      {lines.map((raw, i) => {
        const line = raw.replace(/\r$/, "");
        const t = line.trim();
        if (!t) return <div key={i} className="h-2" />;
        if (/^[─═]{3,}$/.test(t)) return null;
        if (/^【(画面|音效|拍摄|制作提示)/.test(t)) {
          return (
            <p key={i} className="rounded-md border-l-2 border-sky-500/60 bg-sky-500/5 px-3 py-1 text-[13px] text-sky-300/80">
              {t}
            </p>
          );
        }
        if (/^【[^】]+】/.test(t) && t.length < 80) {
          return (
            <p key={i} className="pt-2 text-sm font-semibold text-amber-300">
              {t}
            </p>
          );
        }
        if (/^[一二三四五六七八九十]+、/.test(t)) {
          return (
            <h4 key={i} className="pt-4 text-lg font-bold text-white">
              {t}
            </h4>
          );
        }
        return (
          <p key={i} className="text-[15px] text-zinc-200">
            {t}
          </p>
        );
      })}
    </div>
  );
}
