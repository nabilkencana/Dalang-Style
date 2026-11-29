/**
 * lib/story-magazine.ts
 * Per-story layout for the 3D magazine (components/story/StoryMagazine.tsx):
 * which picture illustrates each adegan, who appears on the cast page, and optional
 * pop-up figures. Story text and sources live in lib/wayang-stories.ts.
 */

export type MagazineMood = 'village' | 'cosmic' | 'dawn' | 'forest';

export interface MagazineVisual {
  image: string;
  /** Optional looping video; when the file exists it replaces `image`. */
  video?: string;
  mood: MagazineMood;
  /** Which part of a wide picture shows on the portrait page: 0 = left edge, 1 = right edge. */
  focusX: number;
}

export interface MagazineCast {
  name: string;
  role: string;
  image: string;
}

/**
 * A cut-out figure that rises off its illustration page in relief. `u`/`v` = where its feet sit on the
 * page (0–1 from the page's top-left), `w`/`h` = its size as a fraction of the page.
 */
export interface MagazinePopup {
  act: number;
  src: string;
  u: number;
  v: number;
  w: number;
  h: number;
  /** Put the illustration caption at the top, when the figure covers the lower page. */
  captionTop?: boolean;
}

export interface MagazineConfig {
  /** One per adegan, in order. */
  visuals: MagazineVisual[];
  cast: MagazineCast[];
  castTitle: string;
  maknaTitle: string;
  popups?: MagazinePopup[];
  /** Extra call to action under the book, e.g. a related interactive page. */
  extraLink?: { label: string; href: string };
}

// puppet cut-outs (no background or name label), lifted from /images/tokoh/wayang-N.webp
const T = '/images/tokoh/cutout';
const DR = '/images/stories/dewa-ruci';

const SEMAR = { name: 'Kyai Semar', role: 'Pamong agung, titisan Batara Ismaya', image: `${T}/wayang-1.png` };
const PETRUK = { name: 'Petruk', role: 'Putra kedua Semar', image: `${T}/wayang-2.png` };
const BAGONG = { name: 'Bagong', role: 'Bungsu para punakawan', image: `${T}/wayang-3.png` };
const GARENG = { name: 'Nala Gareng', role: 'Putra sulung Semar', image: `${T}/wayang-6.png` };

export const MAGAZINES: Record<string, MagazineConfig> = {
  'semar-mbangun-kayangan': {
    visuals: [
      { image: `${DR}/bg-amarta-pagi.webp`, video: '/videos/semar/amarta.mp4', mood: 'dawn', focusX: 0.52 },
      { image: '/images/stories/semar-mbangun-kayangan.webp', video: '/videos/semar/karangkadempel.mp4', mood: 'village', focusX: 0.5 },
      { image: '/images/stories/semar/tluki-seta.jpg', video: '/videos/semar/tluki-seta.mp4', mood: 'forest', focusX: 0.5 },
      { image: '/images/stories/semar/kahyangan.jpg', video: '/videos/semar/kahyangan.mp4', mood: 'cosmic', focusX: 0.5 },
      { image: '/images/stories/semar/semar-guru.jpg', video: '/videos/semar/semar-guru.mp4', mood: 'village', focusX: 0.5 },
      { image: '/images/stories/semar/sri-sadana.jpg', video: '/videos/semar/sri-sadana.mp4', mood: 'dawn', focusX: 0.45 },
    ],
    cast: [SEMAR, GARENG, PETRUK, { ...BAGONG, role: 'Si bungsu yang paling paham' }],
    castTitle: 'Semar & Putra-putranya',
    maknaTitle: 'Kayangan Sejati',
    // Positions come from each cut-out's bounding box in its 768×1376 Gemini canvas, mapped through the
    // page's cover-crop (scale 1046/768, top offset −197px).
    popups: [
      // raised slightly from its spot in the painting so the feet clear the caption
      { act: 3, src: '/images/stories/semar/pop-kresna.png', u: 0.571, v: 0.735, w: 0.486, h: 0.591 },
      // nudged right and scaled to 90% so the card stays inside the page edge
      { act: 4, src: '/images/stories/semar/pop-semar.png', u: 0.42, v: 0.96, w: 0.667, h: 0.568, captionTop: true },
      // drawn smaller than Gemini's cut-out so the pair floats just above the two Jati Wasesa flowers
      { act: 5, src: '/images/stories/semar/pop-srisadana.png', u: 0.54, v: 0.502, w: 0.415, h: 0.413 },
    ],
  },
  'dewa-ruci': {
    visuals: [
      { image: `${DR}/bg-astina.webp`, mood: 'dawn', focusX: 0.5 },
      { image: `${DR}/bg-candramuka.webp`, mood: 'forest', focusX: 0.5 },
      { image: `${DR}/scene-pamitan-amarta.webp`, mood: 'dawn', focusX: 0.5 },
      { image: `${DR}/bg-padepokan-jalan.webp`, mood: 'village', focusX: 0.6 },
      { image: '/images/bima-suci-babak-3-full.webp', mood: 'cosmic', focusX: 0.55 },
      { image: `${DR}/scene-drona-ditolong.webp`, mood: 'dawn', focusX: 0.5 },
    ],
    cast: [
      { name: 'Sang Bima', role: 'Werkudara', image: `${T}/wayang-7.png` },
      { name: 'Resi Durna', role: 'Guru dari Sokalima', image: `${T}/wayang-9.png` },
      { name: 'Arjuna', role: 'Adik Werkudara', image: `${T}/wayang-4.png` },
    ],
    castTitle: 'Murid dan Sang Guru',
    maknaTitle: 'Mengenal Diri Sejati',
    extraLink: { label: 'Tonton Pentas Hidup Dewa Ruci', href: '/kreasi/pentas-dewa-ruci' },
  },
  'arjuna-wiwaha': {
    visuals: [
      { image: '/images/arjuna-wiwaha-babak-1-full.webp', mood: 'forest', focusX: 0.5 },
      { image: '/images/arjuna-wiwaha-babak-2-full.webp', mood: 'forest', focusX: 0.2 },
      { image: '/images/arjuna-wiwaha-babak-2-full.webp', mood: 'forest', focusX: 0.65 },
      { image: '/images/arjuna-wiwaha-babak-3-full.webp', mood: 'dawn', focusX: 0.12 },
      { image: '/images/arjuna-wiwaha-babak-3-full.webp', mood: 'dawn', focusX: 0.8 },
      { image: '/images/arjuna-wiwaha-babak-1-full.webp', mood: 'cosmic', focusX: 0.9 },
    ],
    cast: [{ name: 'Sang Arjuna', role: 'Satria yang bertapa', image: `${T}/wayang-4.png` }],
    castTitle: 'Para Pelaku',
    maknaTitle: 'Teguh dalam Tapa',
  },
  'gatotkaca-gugur': {
    visuals: [
      { image: '/images/stories/gatotkaca-gugur.webp', mood: 'dawn', focusX: 0.5 },
      { image: '/images/gatotkaca-gugur-babak-1-full.webp', mood: 'cosmic', focusX: 0.35 },
      { image: '/images/gatotkaca-gugur-babak-2-full.webp', mood: 'cosmic', focusX: 0.4 },
      { image: '/images/gatotkaca-gugur-babak-3-full.webp', mood: 'dawn', focusX: 0.55 },
    ],
    cast: [{ name: 'Sang Gatotkaca', role: 'Satria Pringgadani', image: `${T}/wayang-5.png` }],
    castTitle: 'Para Pelaku',
    maknaTitle: 'Buah Perbuatan',
  },
  'petruk-dadi-ratu': {
    visuals: [
      { image: '/images/stories/petruk-dadi-ratu.webp', mood: 'village', focusX: 0.5 },
      { image: '/images/petruk-dadi-ratu-babak-1-full.webp', mood: 'forest', focusX: 0.55 },
      { image: '/images/petruk-dadi-ratu-babak-2-full.webp', mood: 'dawn', focusX: 0.5 },
      { image: '/images/petruk-dadi-ratu-babak-3-full.webp', mood: 'village', focusX: 0.55 },
    ],
    cast: [
      { ...PETRUK, role: 'Prabu Welgeduwelbeh' },
      { ...GARENG, role: 'Prabu Pandupragola' },
      BAGONG,
      SEMAR,
    ],
    castTitle: 'Para Punakawan',
    maknaTitle: 'Kuasa yang Dipinjam',
  },
  'bagong-kembar': {
    visuals: [
      { image: `${DR}/bg-cahaya-jagat.webp`, mood: 'cosmic', focusX: 0.5 },
      { image: '/images/tokoh/wayang-3.webp', mood: 'village', focusX: 0.55 },
      { image: '/images/petruk-dadi-ratu-babak-3-full.webp', mood: 'village', focusX: 0.62 },
    ],
    cast: [BAGONG, SEMAR],
    castTitle: 'Semar dan Bayangannya',
    maknaTitle: 'Sahabat Sejati',
  },
  'nala-gareng-meguru': {
    visuals: [
      { image: '/images/nala-gareng-babak-1-full.webp', mood: 'forest', focusX: 0.35 },
      { image: '/images/nala-gareng-babak-1-full.webp', mood: 'forest', focusX: 0.62 },
      { image: '/images/nala-gareng-babak-2-full.webp', mood: 'village', focusX: 0.55 },
    ],
    cast: [GARENG, PETRUK, SEMAR],
    castTitle: 'Dua Satria dan Sang Pamong',
    maknaTitle: 'Tahu Diri',
  },
  'prabu-rahwana-sirna': {
    visuals: [
      { image: '/images/stories/anoman-obong.webp', mood: 'dawn', focusX: 0.4 },
      { image: '/images/rahwana-babak-1-full.webp', mood: 'dawn', focusX: 0.35 },
      { image: '/images/rahwana-babak-2-full.webp', mood: 'cosmic', focusX: 0.55 },
      { image: '/images/rahwana-babak-3-full.webp', mood: 'dawn', focusX: 0.4 },
    ],
    cast: [{ name: 'Prabu Dasamuka', role: 'Raja Alengka', image: `${T}/wayang-8.png` }],
    castTitle: 'Para Pelaku',
    maknaTitle: 'Runtuhnya Angkara',
  },
  'resi-drona-gugur': {
    visuals: [
      { image: '/images/resi-drona-babak-1-full.webp', mood: 'dawn', focusX: 0.45 },
      { image: '/images/resi-drona-babak-2-full.webp', mood: 'cosmic', focusX: 0.4 },
      { image: '/images/resi-drona-babak-3-full.webp', mood: 'dawn', focusX: 0.45 },
    ],
    cast: [{ name: 'Resi Durna', role: 'Senapati Korawa', image: `${T}/wayang-9.png` }],
    castTitle: 'Para Pelaku',
    maknaTitle: 'Menuai Pakarti',
  },
};

export function getMagazine(slug: string): MagazineConfig | undefined {
  return MAGAZINES[slug];
}
