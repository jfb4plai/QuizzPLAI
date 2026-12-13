// Génère un corrigé Word par jeu de questions (public/docs/<id>.docx).
// Lancé par « npm run build » : les fichiers suivent toujours src/question-sets/.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import * as d from 'docx';

const root = fileURLToPath(new URL('..', import.meta.url));
const readJson = (name) => JSON.parse(readFileSync(`${root}src/question-sets/${name}`, 'utf8'));
const sets = readJson('index.json').map((entry) => readJson(entry.fichier));

const PAGE_WIDTH = 9638; // A4 moins les marges, en twips
const ALT = "Deux enseignantes et un référent du Pôle assemblent ensemble, autour d'une table, les pièces d'un puzzle portant les mots « La solution ».";
const border = { style: d.BorderStyle.SINGLE, size: 4, color: '999999' };

function cell(text, width, { head, mark, centre } = {}) {
  return new d.TableCell({
    width: { size: width, type: d.WidthType.DXA },
    borders: { top: border, bottom: border, left: border, right: border },
    margins: { top: 100, bottom: 100, left: 100, right: 100 },
    verticalAlign: d.VerticalAlign.CENTER,
    shading: head ? { fill: '0F6E56', type: d.ShadingType.CLEAR } : mark ? { fill: 'DDEFE9', type: d.ShadingType.CLEAR } : undefined,
    children: [new d.Paragraph({
      alignment: centre ? d.AlignmentType.CENTER : d.AlignmentType.LEFT,
      children: [new d.TextRun({ text, bold: head || mark, color: head ? 'FFFFFF' : undefined, size: head ? 20 : mark ? 32 : 24 })],
    })],
  });
}

const centred = (text, size, extra = {}) => new d.Paragraph({
  alignment: d.AlignmentType.CENTER,
  spacing: { after: 240 },
  children: [new d.TextRun({ text, size, ...extra })],
});

function body(set) {
  const widths = [600, PAGE_WIDTH - 600 - 1200 * set.reponses_possibles.length, ...set.reponses_possibles.map(() => 1200)];
  const header = new d.TableRow({
    tableHeader: true,
    cantSplit: true,
    children: ['N°', 'Situation', ...set.reponses_possibles].map((t, i) => cell(t, widths[i], { head: true, centre: i !== 1 })),
  });
  const rows = set.questions.map((q, k) => new d.TableRow({
    cantSplit: true,
    children: [
      cell(String(k + 1), widths[0], { centre: true }),
      cell(q.situation, widths[1]),
      ...set.reponses_possibles.map((_, j) => {
        const ok = q.bonnes_reponses.includes(j);
        return cell(ok ? '✓' : '', widths[j + 2], { centre: true, mark: ok });
      }),
    ],
  }));
  const explications = set.questions.flatMap((q, k) =>
    q.explication ? [new d.Paragraph({ text: `Question ${k + 1} : ${q.explication}` })] : []);

  return [
    new d.Paragraph({ heading: d.HeadingLevel.HEADING_1, text: set.nom ?? set.titre }),
    new d.Paragraph({ children: [new d.TextRun({ text: set.titre, bold: true })] }),
    new d.Paragraph({ text: 'La case marquée ✓ indique une réponse acceptée. Une question peut en avoir plusieurs.' }),
    new d.Table({ width: { size: PAGE_WIDTH, type: d.WidthType.DXA }, columnWidths: widths, rows: [header, ...rows] }),
    ...explications,
    new d.Paragraph({ heading: d.HeadingLevel.HEADING_1, pageBreakBefore: true, alignment: d.AlignmentType.CENTER, text: 'En conclusion : décider ensemble' }),
    centred("Plusieurs situations peuvent s'interpréter. Elles se discutent.", 26),
    new d.Paragraph({
      alignment: d.AlignmentType.CENTER,
      spacing: { after: 60 },
      children: [new d.ImageRun({
        type: 'jpg',
        data: readFileSync(`${root}public/conclusion.jpg`),
        transformation: { width: 640, height: 357 },
        altText: { name: 'collaboration', title: 'Collaboration', description: ALT },
      })],
    }),
    new d.Paragraph({
      tabStops: [{ type: d.TabStopType.RIGHT, position: PAGE_WIDTH }],
      children: [new d.TextRun({ text: 'Équipe éducative\tRéférent du Pôle', bold: true })],
    }),
    centred('Image générée par IA (Leonardo.ai)', 16, { color: '555555' }),
    centred("Parlons-nous, pour trouver la meilleure solution dans l'intérêt des apprenants.", 28, { bold: true, color: '0F6E56' }),
  ];
}

const document = (set) => new d.Document({
  styles: {
    default: {
      document: { run: { font: 'Arial', size: 24 }, paragraph: { spacing: { after: 100 } } },
      heading1: { run: { font: 'Arial', size: 32, bold: true, color: '0F6E56' }, paragraph: { spacing: { before: 0, after: 160 }, keepNext: true } },
    },
  },
  sections: [{
    properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1134, bottom: 1134, left: 1134, right: 1134 } } },
    footers: {
      default: new d.Footer({
        children: [new d.Paragraph({
          alignment: d.AlignmentType.RIGHT,
          children: [new d.TextRun({ children: ['Pôle Territorial de Liège · page ', d.PageNumber.CURRENT], size: 18 })],
        })],
      }),
    },
    children: body(set),
  }],
});

mkdirSync(`${root}public/docs`, { recursive: true });
for (const set of sets) {
  writeFileSync(`${root}public/docs/${set.id}.docx`, await d.Packer.toBuffer(document(set)));
  console.log(`corrigé Word : ${set.id} (${set.questions.length} questions)`);
}
