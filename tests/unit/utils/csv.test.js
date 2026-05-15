import { Readable } from 'node:stream';
import { stringifyCsv, parseCsv, CsvStringifyTransform } from '#utils/csv';

describe('csv utils', () => {
  it('stringifies rows with escaping', () => {
    expect(
      stringifyCsv([{ id: 1, title: 'Hello, "world"', done: false }]),
    ).toBe('id,title,done\n1,"Hello, ""world""",false\n');
  });

  it('parses csv rows including quoted commas', () => {
    expect(parseCsv('id,title\n1,"Hello, world"\n')).toEqual([
      { id: '1', title: 'Hello, world' },
    ]);
  });

  it('streams csv output with header', async () => {
    const transform = new CsvStringifyTransform(['id', 'title']);
    const chunks = [];

    await new Promise((resolve, reject) => {
      Readable.from([{ id: 1, title: 'Task' }], { objectMode: true })
        .pipe(transform)
        .on('data', (chunk) => chunks.push(chunk.toString()))
        .on('end', resolve)
        .on('error', reject);
    });

    expect(chunks.join('')).toBe('id,title\n1,Task\n');
  });
});
