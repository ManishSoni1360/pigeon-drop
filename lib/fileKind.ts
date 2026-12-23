const KINDS: [RegExp, string][] = [
  [/^(xlsx?|csv|ods|numbers)$/, "#1f9d55"],
  [/^(docx?|odt|rtf|pages|txt|md)$/, "#2b6cb0"],
  [/^(pptx?|odp|key)$/, "#dd6b20"],
  [/^pdf$/, "#e53e3e"],
  [/^(png|jpe?g|gif|webp|svg|heic|bmp)$/, "#805ad5"],
  [/^(zip|rar|7z|tar|gz|tgz)$/, "#b7791f"],
  [/^(mp4|mov|avi|mkv|webm|mp3|wav|m4a)$/, "#d53f8c"],
];

export function fileKind(name: string) {
  const ext = (name.includes(".") ? name.split(".").pop()! : "file").toLowerCase().slice(0, 4);
  const color = KINDS.find(([re]) => re.test(ext))?.[1] ?? "#718096";
  return { ext: ext.toUpperCase(), color };
}
