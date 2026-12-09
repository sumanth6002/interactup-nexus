export function saveAs(filename: string, content: Blob | string, mime = "text/plain;charset=utf-8") {
  const blob = typeof content === "string" ? new Blob([content], { type: mime }) : content;
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export function canvasImage(canvas: HTMLCanvasElement, name: string) {
  return new Promise<boolean>((resolve) => {
    canvas.toBlob((blob) => {
      if (blob) saveAs(name, blob);
      resolve(Boolean(blob));
    }, "image/png");
  });
}

export function wrapText(ctx: CanvasRenderingContext2D, text: string, width: number) {
  const lines: string[] = [];
  for (const paragraph of text.split(/\n/)) {
    let line = "";
    for (const word of paragraph.trim().split(/\s+/)) {
      const candidate = line ? line + " " + word : word;
      if (ctx.measureText(candidate).width <= width) {
        line = candidate;
        continue;
      }
      if (line) lines.push(line);
      line = "";
      for (const letter of Array.from(word)) {
        const next = line + letter;
        if (ctx.measureText(next).width > width && line) {
          lines.push(line);
          line = letter;
        } else line = next;
      }
    }
    lines.push(line);
  }
  return lines;
}
