import albumsMeta from '../content/portfolio.json';

const R2_PHOTOS_URL = 'https://photo.photokovalenko.site/portfolio';
const R2_PHOTOS_BY_SLUG: Record<string, string[]> = {
  children: Array.from({ length: 9 }, (_, index) =>
    `${String(index + 2).padStart(2, '0')}.webp`,
  ),
  reportage: ['210123-223.JPG'],
};

export type AlbumMeta = (typeof albumsMeta)[number];

export type AlbumPhoto = {
  src: string;
  filename: string;
};

export type Album = AlbumMeta & {
  cover: string;
  photos: AlbumPhoto[];
};

function photoNamesForManifest(manifest: unknown, slug: string): string[] {
  if (Array.isArray(manifest)) {
    return manifest.filter((name): name is string => typeof name === 'string');
  }

  if (manifest && typeof manifest === 'object') {
    const record = manifest as Record<string, unknown>;
    const album = record[slug];
    const photos = album ?? record.photos;

    if (Array.isArray(photos)) {
      return photos.filter((name): name is string => typeof name === 'string');
    }
  }

  return [];
}

async function fetchPhotoNames(slug: string): Promise<string[]> {
  const manifestUrls = [
    `${R2_PHOTOS_URL}/manifest.json`,
    `${R2_PHOTOS_URL}/${slug}/manifest.json`,
  ];

  for (const url of manifestUrls) {
    try {
      const response = await fetch(url);
      if (!response.ok) continue;

      const manifest = await response.json();
      const names = photoNamesForManifest(manifest, slug);
      if (names.length > 0) return names;
    } catch {
      continue;
    }
  }

  return [];
}

async function photosForSlug(slug: string): Promise<AlbumPhoto[]> {
  let names = await fetchPhotoNames(slug);

  if (names.length === 0) {
    names = R2_PHOTOS_BY_SLUG[slug] ?? [];
  }

  return names
    .map((name) => {
      const filename = name.split('/').pop() ?? name;
      const src = name.startsWith('http')
        ? name
        : `${R2_PHOTOS_URL}/${slug}/${name.replace(/^\/+/, '')}`;

      return { src, filename };
    })
    .sort((a, b) =>
      a.filename.localeCompare(b.filename, undefined, { numeric: true }),
    );
}

export async function getAlbums(): Promise<Album[]> {
  return Promise.all(albumsMeta.map(async (meta) => {
    const photos = await photosForSlug(meta.slug);
    const cover = `${R2_PHOTOS_URL}/${meta.slug}/cover.webp`;

    return { ...meta, cover, photos };
  }));
}

export async function getAlbum(slug: string): Promise<Album | undefined> {
  return (await getAlbums()).find((album) => album.slug === slug);
}
