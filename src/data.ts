// 所有成品文件都放在项目根目录的「导出成品」文件夹里，源码下载时可以直接看到。
const chapterRaw = import.meta.glob("../导出成品/章节/*.txt", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

const planRaw = import.meta.glob("../导出成品/00_*.txt", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

const allRaw = import.meta.glob("../导出成品/全稿合集*.txt", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

const coverUrls = import.meta.glob("../导出成品/封面/*.jpg", {
  query: "?url",
  import: "default",
  eager: true,
}) as Record<string, string>;

export interface Chapter {
  no: number;
  fileName: string;
  title: string;
  text: string;
  punch: string;
  duration: string;
  head: string;
  hook: string;
  body: string;
}

function baseName(path: string) {
  return path.split("/").pop() ?? path;
}

function splitChapter(text: string) {
  const hookIdx = text.indexOf("【片头钩子");
  const bodyIdx = text.indexOf("【正文】");
  if (hookIdx < 0 || bodyIdx < 0 || bodyIdx < hookIdx) {
    return { head: "", hook: "", body: text };
  }
  return {
    head: text.slice(0, hookIdx),
    hook: text.slice(hookIdx, bodyIdx),
    body: text.slice(bodyIdx),
  };
}

export const chapters: Chapter[] = Object.entries(chapterRaw)
  .map(([path, text]) => {
    const fileName = baseName(path);
    const m = fileName.match(/^第(\d+)章_(.*)\.txt$/);
    const no = m ? parseInt(m[1], 10) : 0;
    const title = m ? m[2] : fileName;
    const punch = text.match(/【本章爆点】([^\n]*)/)?.[1] ?? "";
    const duration = text.match(/【预计时长】([^\n]*)/)?.[1] ?? "";
    return { no, fileName, title, text, punch, duration, ...splitChapter(text) };
  })
  .sort((a, b) => a.no - b.no);

const planEntry = Object.entries(planRaw)[0];
export const plan = {
  fileName: planEntry ? baseName(planEntry[0]) : "",
  text: planEntry ? planEntry[1] : "",
};

const allEntry = Object.entries(allRaw)[0];
export const fullScript = {
  fileName: allEntry ? baseName(allEntry[0]) : "",
  text: allEntry ? allEntry[1] : "",
};

export interface Cover {
  id: string;
  fileName: string;
  label: string;
  url: string;
}

export const covers: Cover[] = Object.entries(coverUrls)
  .map(([path, url]) => {
    const fileName = baseName(path);
    return {
      id: fileName.slice(0, 3),
      fileName,
      label: fileName.replace(/\.jpg$/, "").replace(/^封面[A-Z]_/, ""),
      url,
    };
  })
  .sort((a, b) => a.fileName.localeCompare(b.fileName));

export function downloadText(fileName: string, text: string) {
  const blob = new Blob(["\ufeff" + text.replace(/^\ufeff/, "")], {
    type: "text/plain;charset=utf-8",
  });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
