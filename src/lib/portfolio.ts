import albumsMeta from '../content/portfolio.json';

const R2_PHOTOS_URL = 'https://photo.photokovalenko.site/portfolio';

export type AlbumMeta = (typeof albumsMeta)[number];

export type AlbumPhoto = {
  src: string;
  filename: string;
};

export type Album = AlbumMeta & {
  cover: string;
  photos: AlbumPhoto[];
};

function photosForSlug(slug: string): AlbumPhoto[] {
  if (slug === 'children') {
    return Array.from({ length: 9 }, (_, index) => {
      const filename = `${String(index + 2).padStart(2, '0')}.webp`;
      return {
        src: `${R2_PHOTOS_URL}/${slug}/${filename}`,
        filename,
      };
    });
  }

  return [];
}

export function getAlbums(): Album[] {
  return albumsMeta.map((meta) => {
    const photos = photosForSlug(meta.slug);
    const cover = `${R2_PHOTOS_URL}/${meta.slug}/cover.webp`;

    return { ...meta, cover, photos };
  });
}

export function getAlbum(slug: string): Album | undefined {
  return getAlbums().find((album) => album.slug === slug);
}
