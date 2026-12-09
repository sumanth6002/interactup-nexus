import { wrapText } from "./exports";

export async function downloadProposal(title: string, subtitle: string, sections: { title: string; text: string }[], filename: string) {
  const { jsPDF } = await import("jspdf");
  const pdf = new jsPDF({ unit: "mm", format: "a4", compress: true });
  pdf.setProperties({ title, subject: subtitle, creator: "InteractUp Nexus hackathon concept" });
  let y = 0;
  function startPage(first = false) {
    if (!first) pdf.addPage();
    pdf.setFillColor("#c6e8fa"); pdf.rect(0, 0, 210, first ? 53 : 22, "F");
    pdf.setTextColor("#790c35"); pdf.setFont("helvetica", "bold"); pdf.setFontSize(10);
    pdf.text("INTERACTUP  /  PROPOSAL DRAFT", 16, 14);
    if (first) {
      pdf.setFontSize(25); pdf.text(title, 16, 30);
      pdf.setFont("helvetica", "normal"); pdf.setFontSize(11); pdf.text(subtitle, 16, 41);
    }
    y = first ? 62 : 33;
  }
  function room(space: number) { if (y + space > 278) startPage(); }
  const raster = document.createElement("canvas");
  raster.width = 1330;
  raster.height = 46;
  const canvas = raster.getContext("2d");

  startPage(true);
  const lineHeight = 5.1;
  for (const section of sections) {
    pdf.setFont("helvetica", "normal"); pdf.setFontSize(10.5);
    if (canvas) canvas.font = "27px Arial, sans-serif";
    const paragraphs = section.text.split("\n").map((paragraph) => {
      const useImage = /[^\u0000-\u00ff]/.test(paragraph) && canvas;
      const lines: string[] = useImage ? wrapText(useImage, paragraph, 1290) : pdf.splitTextToSize(paragraph, 178);
      return { useImage, lines: lines.length ? lines : [""] };
    });
    const sectionHeight = 6.5 + lineHeight * paragraphs.reduce((count, paragraph) => count + paragraph.lines.length, 0);
    room(sectionHeight <= 235 ? sectionHeight : 17);
    pdf.setTextColor("#790c35"); pdf.setFont("helvetica", "bold"); pdf.setFontSize(13);
    pdf.text(section.title, 16, y); y += 6.5;
    for (const { useImage, lines } of paragraphs) {
      for (const line of lines) {
        room(lineHeight);
        if (useImage) {
          useImage.clearRect(0, 0, raster.width, raster.height);
          useImage.fillStyle = "#191e29"; useImage.fillText(line, 2, 31);
          pdf.addImage(raster.toDataURL("image/png"), "PNG", 16, y - 4, 178, 6.2);
        } else {
          pdf.setTextColor("#191e29"); pdf.setFont("helvetica", "normal"); pdf.setFontSize(10.5);
          pdf.text(line, 16, y);
        }
        y += lineHeight;
      }
    }
    y += 3.75;
  }
  for (let page = 1; page <= pdf.getNumberOfPages(); page++) {
    pdf.setPage(page);
    pdf.setDrawColor("#790c35"); pdf.line(16, 282, 194, 282);
    pdf.setTextColor("#790c35"); pdf.setFontSize(9); pdf.setFont("helvetica", "normal");
    pdf.text("InteractUp Nexus National Hackathon concept", 16, 287);
    pdf.text(String(page), 194, 287, { align: "right" });
  }
  pdf.save(filename);
}
