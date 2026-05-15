function createMultipartPayload({
  fieldName = 'file',
  filename,
  contentType,
  content,
}) {
  const boundary = '----vitest-boundary';
  const start = [
    `--${boundary}`,
    `Content-Disposition: form-data; name="${fieldName}"; filename="${filename}"`,
    `Content-Type: ${contentType}`,
    '',
    '',
  ].join('\r\n');
  const end = `\r\n--${boundary}--\r\n`;
  const fileContent = Buffer.isBuffer(content) ? content : Buffer.from(content);

  return {
    body: Buffer.concat([
      Buffer.from(start, 'utf8'),
      fileContent,
      Buffer.from(end, 'utf8'),
    ]),
    headers: {
      'content-type': `multipart/form-data; boundary=${boundary}`,
    },
  };
}

export { createMultipartPayload };
