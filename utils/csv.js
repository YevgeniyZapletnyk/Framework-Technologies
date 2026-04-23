import { Transform } from 'node:stream';

function escapeCsvValue(value) {
  const stringValue =
    value === null || value === undefined ? '' : String(value);

  if (/[",\n\r]/.test(stringValue)) {
    return `"${stringValue.replace(/"/g, '""')}"`;
  }

  return stringValue;
}

function stringifyCsv(items) {
  if (items.length === 0) {
    return 'id,title,done,priority,dueDate,image\n';
  }

  const headers = Object.keys(items[0]);
  const rows = [headers.join(',')];

  for (const item of items) {
    rows.push(headers.map((header) => escapeCsvValue(item[header])).join(','));
  }

  return `${rows.join('\n')}\n`;
}

class CsvStringifyTransform extends Transform {
  constructor(headers) {
    super({ objectMode: true });
    this.headers = headers;
    this.headerSent = false;
  }

  _transform(item, _encoding, callback) {
    try {
      if (!this.headerSent) {
        this.push(`${this.headers.join(',')}\n`);
        this.headerSent = true;
      }

      const row = this.headers
        .map((header) => escapeCsvValue(item[header]))
        .join(',');

      this.push(`${row}\n`);
      callback();
    } catch (error) {
      callback(error);
    }
  }

  _flush(callback) {
    if (!this.headerSent) {
      this.push(`${this.headers.join(',')}\n`);
    }

    callback();
  }
}

function parseCsvLine(line) {
  const result = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];
    const nextChar = line[i + 1];

    if (char === '"') {
      if (inQuotes && nextChar === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }

      continue;
    }

    if (char === ',' && !inQuotes) {
      result.push(current);
      current = '';
      continue;
    }

    current += char;
  }

  result.push(current);
  return result;
}

function parseCsv(content) {
  const lines = content
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length === 0) {
    return [];
  }

  const headers = parseCsvLine(lines[0]);

  return lines.slice(1).map((line) => {
    const values = parseCsvLine(line);
    return headers.reduce((accumulator, header, index) => {
      accumulator[header] = values[index] ?? '';
      return accumulator;
    }, {});
  });
}

export { stringifyCsv, parseCsv, CsvStringifyTransform };
