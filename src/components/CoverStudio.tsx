import { useCallback, useEffect, useRef, useState } from "react";
import { covers } from "../data";
import { cn } from "../utils/cn";

interface Preset {
  badge: string;
  big: string;
  red: string;
}

// 与「00_爆点方案」里的封面文案保持一致
const PRESETS: Record<string, Preset> = {
  封面A: { badge: "波兰1939", big: "36天灭一国", red: "德军却差点翻车" },
  封面B: { badge: "真实战报", big: "华沙一天", red: "装甲师被打残" },
  封面C: { badge: "1939.10", big: "连夜开会", red: "德军的检讨书" },
  封面D: { badge: "钢铁洪流？", big: "5000匹马", red: "一个师的真相" },
};

const W = 1920;
const H = 1080;
const FONT = '"Noto Sans SC","PingFang SC","Microsoft YaHei","Heiti SC","WenQuanYi Micro Hei",sans-serif';

export function CoverStudio() {
  const [coverIdx, setCoverIdx] = useState(0);
  const cover = covers[coverIdx];
  const [text, setText] = useState<Preset>(PRESETS["封面A"]);
  const [align, setAlign] = useState<"left" | "center">("left");
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !cover) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const img = new Image();
    img.onload = () => {
      ctx.clearRect(0, 0, W, H);
      // cover-fit
      const s = Math.max(W / img.width, H / img.height);
      const dw = img.width * s;
      const dh = img.height * s;
      ctx.drawImage(img, (W - dw) / 2, (H - dh) / 2, dw, dh);

      // 暗角 + 文字区渐变
      const g = ctx.createLinearGradient(0, 0, align === "left" ? W * 0.75 : 0, 0);
      if (align === "left") {
        g.addColorStop(0, "rgba(0,0,0,0.88)");
        g.addColorStop(0.55, "rgba(0,0,0,0.45)");
        g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
      } else {
        ctx.fillStyle = "rgba(0,0,0,0.38)";
        ctx.fillRect(0, 0, W, H);
      }
      const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.45, W / 2, H / 2, H * 1.0);
      v.addColorStop(0, "rgba(0,0,0,0)");
      v.addColorStop(1, "rgba(0,0,0,0.55)");
      ctx.fillStyle = v;
      ctx.fillRect(0, 0, W, H);

      const x = align === "left" ? 110 : W / 2;
      ctx.textAlign = align;
      ctx.textBaseline = "alphabetic";
      ctx.lineJoin = "round";

      // 角标
      if (text.badge) {
        ctx.font = `900 54px ${FONT}`;
        const tw = ctx.measureText(text.badge).width;
        const bx = align === "left" ? x : x - tw / 2 - 28;
        ctx.fillStyle = "#E5322D";
        ctx.fillRect(bx, 150, tw + 56, 84);
        ctx.fillStyle = "#fff";
        ctx.textAlign = "left";
        ctx.fillText(text.badge, bx + 28, 210);
        ctx.textAlign = align;
      }

      // 自适应字号，保证不超出
      const fit = (str: string, base: number, maxW: number) => {
        let size = base;
        ctx.font = `900 ${size}px ${FONT}`;
        while (ctx.measureText(str).width > maxW && size > 40) {
          size -= 4;
          ctx.font = `900 ${size}px ${FONT}`;
        }
        return size;
      };
      const maxW = align === "left" ? W * 0.62 : W * 0.86;

      // 大字（白）
      const s1 = fit(text.big, 230, maxW);
      ctx.font = `900 ${s1}px ${FONT}`;
      const y1 = 520;
      ctx.lineWidth = 18;
      ctx.strokeStyle = "#000";
      ctx.strokeText(text.big, x, y1);
      ctx.fillStyle = "#fff";
      ctx.fillText(text.big, x, y1);

      // 红字
      const s2 = fit(text.red, 170, maxW);
      ctx.font = `900 ${s2}px ${FONT}`;
      const y2 = y1 + s2 + 40;
      ctx.lineWidth = 16;
      ctx.strokeStyle = "#000";
      ctx.strokeText(text.red, x, y2);
      ctx.fillStyle = "#FF3B30";
      ctx.fillText(text.red, x, y2);
    };
    img.src = cover.url;
  }, [cover, text, align]);

  useEffect(() => {
    draw();
    if (document.fonts?.ready) document.fonts.ready.then(draw);
  }, [draw]);

  const pick = (i: number) => {
    setCoverIdx(i);
    const key = covers[i].fileName.slice(0, 3);
    if (PRESETS[key]) setText(PRESETS[key]);
  };

  const exportPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.toBlob((blob) => {
      if (!blob) return;
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `封面成品_${cover.fileName.replace(".jpg", "")}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    }, "image/png");
  };

  const downloadRaw = () => {
    const a = document.createElement("a");
    a.href = cover.url;
    a.download = cover.fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
      <div>
        <div className="overflow-hidden rounded-2xl border border-zinc-800 bg-black shadow-2xl shadow-black/50">
          <canvas ref={canvasRef} width={W} height={H} className="block h-auto w-full" />
        </div>
        <p className="mt-3 text-xs text-zinc-500">
          预览为 1920×1080（16:9）。底图为写实风格 AI 生成，不含任何文字、旗帜和标志；文字在浏览器里实时叠加，导出为 PNG。
        </p>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {covers.map((c, i) => (
            <button
              key={c.fileName}
              onClick={() => pick(i)}
              className={cn(
                "group overflow-hidden rounded-xl border-2 text-left transition",
                i === coverIdx ? "border-red-500" : "border-zinc-800 hover:border-zinc-600"
              )}
            >
              <img src={c.url} alt={c.label} className="aspect-video w-full object-cover transition group-hover:scale-105" />
              <div className="bg-zinc-900 px-2.5 py-1.5 text-xs text-zinc-300">
                {c.fileName.slice(0, 3)} · {c.label}
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5">
        <h3 className="text-lg font-bold text-white">封面文案</h3>
        {(
          [
            ["badge", "角标"],
            ["big", "大字（白）"],
            ["red", "红字（反差点）"],
          ] as const
        ).map(([k, label]) => (
          <label key={k} className="block">
            <span className="mb-1 block text-xs text-zinc-400">{label}</span>
            <input
              value={text[k]}
              onChange={(e) => setText({ ...text, [k]: e.target.value })}
              className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white outline-none focus:border-red-500"
            />
          </label>
        ))}

        <div>
          <span className="mb-1 block text-xs text-zinc-400">排版</span>
          <div className="grid grid-cols-2 gap-2">
            {(["left", "center"] as const).map((a) => (
              <button
                key={a}
                onClick={() => setAlign(a)}
                className={cn(
                  "rounded-lg border px-3 py-2 text-sm transition",
                  align === a ? "border-red-500 bg-red-500/15 text-white" : "border-zinc-700 text-zinc-400 hover:bg-zinc-800"
                )}
              >
                {a === "left" ? "靠左（封面A适用）" : "居中"}
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={exportPng}
          className="w-full rounded-xl bg-red-600 py-3 text-sm font-bold text-white transition hover:bg-red-500"
        >
          导出带文字封面 PNG
        </button>
        <button
          onClick={downloadRaw}
          className="w-full rounded-xl border border-zinc-700 py-3 text-sm font-semibold text-zinc-200 transition hover:bg-zinc-800"
        >
          下载无文字底图（JPG）
        </button>

        <div className="rounded-xl bg-zinc-950 p-4 text-xs leading-relaxed text-zinc-400">
          <div className="mb-1 font-semibold text-zinc-200">排版小贴士</div>
          文字不超过 12 个字、不超过两行；红字放“反差点”；手机缩略图下也要看得清。
          封面A 左侧是暗部，适合放大字。
        </div>
      </div>
    </div>
  );
}
