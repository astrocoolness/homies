export type GalleryImage = {
  id: string;
  homieId: string;
  name: string;
  slug: string;
  date: string;
  src: string;
  width: number;
  height: number;
};

export type GalleryDay = {
  date: string;
  images: GalleryImage[];
};

export type GalleryManifest = {
  version: number;
  updated: string;
  days: GalleryDay[];
};

export type RosterHomie = {
  id: string;
  name: string;
  bio: string;
  portrait: string;
};

export type HomieRoster = {
  homies: RosterHomie[];
};

export type FeedHomie = {
  id: string;
  name: string;
  bio: string;
  portrait: string;
  latestImage: string | null;
};

export type HomiesFeed = {
  homies: FeedHomie[];
};
