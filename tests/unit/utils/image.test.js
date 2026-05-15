import { buildImageUrl, withImageUrl } from '#utils/image';

describe('image utils', () => {
  const request = {
    protocol: 'http',
    host: 'localhost:3000',
  };

  it('builds public image urls', () => {
    expect(buildImageUrl(request, '/1/image.png')).toBe(
      'http://localhost:3000/uploads/1/image.png',
    );
  });

  it('returns null when image is missing', () => {
    expect(buildImageUrl(request, null)).toBeNull();
  });

  it('decorates item with image url', () => {
    expect(
      withImageUrl(request, {
        id: 1,
        image: '1/image.png',
      }),
    ).toEqual({
      id: 1,
      image: 'http://localhost:3000/uploads/1/image.png',
    });
  });
});
