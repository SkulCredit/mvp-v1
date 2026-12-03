import zlib from "zlib";
import ApiError from "./apiError";

function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      result.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

function parseCsvBuffer(buffer: Buffer): Array<Record<string, string>> {
  const text = buffer.toString("utf8").replace(/^\uFEFF/, "");
  const lines: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
      current += ch;
    } else if ((ch === "\n" || ch === "\r") && !inQuotes) {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      if (current.trim().length > 0) lines.push(current);
      current = "";
    } else {
      current += ch;
    }
  }
  if (current.trim().length > 0) lines.push(current);

  if (lines.length < 2) {
    throw new ApiError(400, "CSV file must contain a header row and at least one data row.");
  }

  const headers = parseCsvLine(lines[0]).map((h) => h.trim());
  const rows: Array<Record<string, string>> = [];

  for (let i = 1; i < lines.length; i++) {
    const values = parseCsvLine(lines[i]);
    if (values.every((v) => v === "")) continue;
    const row: Record<string, string> = {};
    headers.forEach((h, idx) => {
      if (h) row[h] = values[idx] ?? "";
    });
    rows.push(row);
  }

  return rows;
}

function extractZipEntries(buffer: Buffer): Map<string, Buffer> {
  const entries = new Map<string, Buffer>();
  let eocdOffset = -1;

  for (let i = buffer.length - 22; i >= Math.max(0, buffer.length - 65557); i--) {
    if (buffer.readUInt32LE(i) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset === -1) {
    throw new ApiError(400, "Invalid XLSX file: ZIP end of central directory not found.");
  }

  const cdSize = buffer.readUInt32LE(eocdOffset + 12);
  const cdOffset = buffer.readUInt32LE(eocdOffset + 16);
  let pos = cdOffset;
  const cdEnd = cdOffset + cdSize;

  while (pos < cdEnd && pos + 46 <= buffer.length) {
    if (buffer.readUInt32LE(pos) !== 0x02014b50) break;

    const compression = buffer.readUInt16LE(pos + 10);
    const compressedSize = buffer.readUInt32LE(pos + 20);
    const nameLen = buffer.readUInt16LE(pos + 28);
    const extraLen = buffer.readUInt16LE(pos + 30);
    const commentLen = buffer.readUInt16LE(pos + 32);
    const localHeaderOffset = buffer.readUInt32LE(pos + 42);

    const fileName = buffer.toString("utf8", pos + 46, pos + 46 + nameLen);
    pos += 46 + nameLen + extraLen + commentLen;

    if (localHeaderOffset + 30 > buffer.length) continue;
    const localNameLen = buffer.readUInt16LE(localHeaderOffset + 26);
    const localExtraLen = buffer.readUInt16LE(localHeaderOffset + 28);
    const dataStart = localHeaderOffset + 30 + localNameLen + localExtraLen;
    const compressedData = buffer.subarray(dataStart, dataStart + compressedSize);

    if (compression === 0) {
      entries.set(fileName, compressedData);
    } else if (compression === 8) {
      entries.set(fileName, zlib.inflateRawSync(compressedData));
    }
  }

  return entries;
}

function decodeXmlEntities(str: string): string {
  return str
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, dec) => String.fromCharCode(Number(dec)));
}

function colRefToIndex(ref: string): number {
  const letters = ref.replace(/[0-9]/g, "").toUpperCase();
  let idx = 0;
  for (let i = 0; i < letters.length; i++) {
    idx = idx * 26 + (letters.charCodeAt(i) - 64);
  }
  return idx - 1;
}

function parseXlsxBuffer(buffer: Buffer): Array<Record<string, string>> {
  const entries = extractZipEntries(buffer);
  const sharedStrings: string[] = [];

  const ssBuf = entries.get("xl/sharedStrings.xml");
  if (ssBuf) {
    const ssXml = ssBuf.toString("utf8");
    const siMatches = ssXml.match(/<si[\s>][\s\S]*?<\/si>/g) ?? [];
    for (const si of siMatches) {
      const tMatches = si.match(/<t[^>]*>([\s\S]*?)<\/t>/g) ?? [];
      const text = tMatches
        .map((t) => decodeXmlEntities(t.replace(/<[^>]+>/g, "")))
        .join("");
      sharedStrings.push(text);
    }
  }

  const sheetKey =
    entries.has("xl/worksheets/sheet1.xml")
      ? "xl/worksheets/sheet1.xml"
      : Array.from(entries.keys()).find((k) =>
          /^xl\/worksheets\/sheet\d+\.xml$/i.test(k),
        );

  if (!sheetKey) {
    throw new ApiError(400, "Invalid XLSX file: no worksheet found.");
  }

  const sheetXml = entries.get(sheetKey)!.toString("utf8");
  const rowMatches = sheetXml.match(/<row[\s>][\s\S]*?<\/row>/g) ?? [];
  const matrix: string[][] = [];

  for (const rowXml of rowMatches) {
    const cells: string[] = [];
    const cellMatches = rowXml.match(/<c\b[\s\S]*?(?:<\/c>|\/>)/g) ?? [];

    for (const cellXml of cellMatches) {
      const refMatch = cellXml.match(/\br="([A-Z]+\d+)"/i);
      const colIdx = refMatch ? colRefToIndex(refMatch[1]) : cells.length;
      const typeMatch = cellXml.match(/\bt="([^"]+)"/i);
      const cellType = typeMatch ? typeMatch[1] : "";

      let value = "";
      if (cellType === "inlineStr") {
        const isMatch = cellXml.match(/<is>[\s\S]*?<t[^>]*>([\s\S]*?)<\/t>[\s\S]*?<\/is>/i);
        value = isMatch ? decodeXmlEntities(isMatch[1]) : "";
      } else {
        const vMatch = cellXml.match(/<v[^>]*>([\s\S]*?)<\/v>/i);
        if (vMatch) {
          const raw = vMatch[1];
          if (cellType === "s") {
            value = sharedStrings[Number(raw)] ?? "";
          } else {
            value = decodeXmlEntities(raw);
          }
        }
      }

      while (cells.length <= colIdx) cells.push("");
      cells[colIdx] = value.trim();
    }

    if (cells.some((c) => c !== "")) {
      matrix.push(cells);
    }
  }

  if (matrix.length < 2) {
    throw new ApiError(400, "Excel file must contain a header row and at least one data row.");
  }

  const HEADER_HINTS = [
    "schoolname",
    "nameofschool",
    "school",
    "institutionname",
    "email",
    "phonenumber",
    "address",
  ];
  let headerRowIdx = 0;
  for (let r = 0; r < Math.min(matrix.length, 10); r++) {
    const nonEmpty = matrix[r].filter((c) => c !== "");
    if (nonEmpty.length < 2) continue;
    const normalizedCells = nonEmpty.map((c) =>
      c.toLowerCase().replace(/[^a-z0-9]/g, ""),
    );
    if (normalizedCells.some((c) => HEADER_HINTS.some((h) => c.includes(h)))) {
      headerRowIdx = r;
      break;
    }
  }

  const headers = matrix[headerRowIdx].map((h) => h.trim());
  const rows: Array<Record<string, string>> = [];

  for (let i = headerRowIdx + 1; i < matrix.length; i++) {
    const vals = matrix[i];
    if (vals.every((v) => v === "")) continue;
    const row: Record<string, string> = {};
    headers.forEach((h, idx) => {
      if (h) row[h] = vals[idx] ?? "";
    });
    rows.push(row);
  }

  return rows;
}

export function parseSpreadsheetBuffer(
  buffer: Buffer,
  originalName: string,
): Array<Record<string, string>> {
  const ext = originalName.toLowerCase().split(".").pop() ?? "";
  if (ext === "csv") return parseCsvBuffer(buffer);
  if (ext === "xlsx") return parseXlsxBuffer(buffer);
  throw new ApiError(400, "Unsupported file format. Please upload a .csv or .xlsx file.");
}
