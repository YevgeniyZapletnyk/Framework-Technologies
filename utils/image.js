function buildImageUrl(request, imagePath) {
  if (!imagePath) {
    return null;
  }

  const normalizedPath = imagePath.startsWith('/')
    ? imagePath
    : `/${imagePath}`;
  return `${request.protocol}://${request.host}/uploads${normalizedPath}`;
}

function withImageUrl(request, item) {
  if (!item) {
    return item;
  }

  return {
    ...item,
    image: buildImageUrl(request, item.image),
  };
}

export { buildImageUrl, withImageUrl };
