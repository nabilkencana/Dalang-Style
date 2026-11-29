/**
 * lib/wayang-stories.ts
 * Database naskah cerita dan lakon wayang kurasi Nusantara untuk Wayang Jawi.
 * Disesuaikan 1-ke-1 secara presisi dengan 9 Tokoh Wayang utama di Jagad Pakeliran.
 */

export interface StoryAct {
  actNumber: number;
  actTitle: string;
  sceneSetting?: string;
  content: string;
  image?: string;
  sceneArtwork?: string;
}

export interface CharacterProfile {
  name: string;
  role: string;
  description: string;
}

export interface WayangStoryItem {
  id: string;
  slug: string;
  tokohSlug: string; // Link directly to tokoh detail /tokoh/[slug]
  title: string;
  javaneseTitle?: string;
  category: 'mahabharata' | 'ramayana' | 'punokawan' | 'carangan' | 'ksatria';
  categoryLabel: string;
  mainCharacter: string;
  characterRole: string;
  supportingCharacters: string[];
  castProfiles?: CharacterProfile[];
  readingTime: string;
  tagline: string;
  synopsis: string;
  coverImage: string;
  sulukOpening: string;
  acts: StoryAct[];
  pituturLuhur: {
    javaneseQuote: string;
    translation: string;
    moralLesson: string;
  };
  culturalSignificance?: string;
  /** How this retelling relates to the dalang versions it draws on. */
  versionNote?: string;
  /** `url` is the short form printed on the page, `href` the full link it opens. */
  references?: { label: string; detail: string; url: string; href: string }[];
  featured?: boolean;
}

export interface StoryCategoryOption {
  id: string;
  label: string;
  description: string;
}

export const STORY_CATEGORIES: StoryCategoryOption[] = [
  { id: 'semua', label: 'Semua Kisah', description: '9 Koleksi lakon lengkap tokoh wayang' },
  { id: 'mahabharata', label: 'Mahabharata', description: 'Perang suci trah Pandawa & takdir dharma' },
  { id: 'punokawan', label: 'Punakawan', description: 'Kearifan rakyat, humor cerdas & kritik sosial' },
  { id: 'ramayana', label: 'Ramayana', description: 'Kembara kesucian cinta & angkara Dasamuka' },
];

export const WAYANG_STORIES: WayangStoryItem[] = [
  // 1. SANG BIMA (Werkudara) — wayang-7.webp
  {
    id: 'dewa-ruci',
    slug: 'dewa-ruci',
    tokohSlug: 'sang-bima',
    title: 'Lakon Dewa Ruci (Bima Suci)',
    javaneseTitle: 'ꦭꦏꦺꦴꦤ꧀ꦢꦺꦮꦫꦸꦕꦶ',
    category: 'mahabharata',
    categoryLabel: 'Mahabharata',
    mainCharacter: 'Sang Bima (Werkudara)',
    characterRole: 'Satria Pandawa • Pencari Sangkan Paraning Dumadi',
    supportingCharacters: [
      'Resi Durna',
      'Prabu Duryudana',
      'Patih Sengkuni',
      'Adipati Karna',
      'Prabu Kresna',
      'Arjuna',
      'Dewi Kunti',
      'Begawan Abiyasa',
      'Batara Indra',
      'Batara Bayu',
      'Naga Nemburnawa',
      'Dewa Ruci',
    ],
    castProfiles: [
      { name: 'Sang Bima', role: 'Werkudara, Pencari Air Hidup', description: 'Satria Pandawa yang patuh pada gurunya hingga rela terjun ke samudra.' },
      { name: 'Dewa Ruci', role: 'Guru Sejati', description: 'Sosok kerdil serupa Bima yang mengajarkan bahwa air hidup ada di dalam diri manusia.' },
      { name: 'Resi Durna', role: 'Guru dari Sokalima', description: 'Atas siasat Korawa memberi Bima tugas yang mustahil, lalu bersumpah menyusulnya ke laut.' },
      { name: 'Prabu Kresna', role: 'Raja Dwarawati', description: 'Penasihat Pandawa yang menuntun Arjuna menghadapi tipu daya Durna.' },
    ],
    readingTime: '9 Menit Baca',
    tagline: 'Perjalanan Werkudara Mencari Air Hidup hingga Bertemu Diri Sejatinya',
    synopsis:
      'Atas siasat para Korawa, Resi Durna menyuruh Werkudara mencari Kayu Gung Susuhing Angin dan Tirta Pawitra. Setelah ditipu di gunung dan ditentang keluarganya, Werkudara terjun ke samudra, mengalahkan naga Nemburnawa, dan bertemu Dewa Ruci yang mengajarkan bahwa air hidup ada di dalam diri manusia sendiri.',
    coverImage: '/images/stories/dewa-ruci.webp',
    sulukOpening: 'Pitutur Jawa • "Ngudi sangkan paraning dumadi." — mencari asal dan tujuan segala yang ada.',
    culturalSignificance:
      'Kisah Dewa Ruci tidak terdapat dalam Mahabharata India. Ia gubahan Jawa yang sumber utamanya karya Yasadipura I dari Surakarta. Lakon ini dibaca sebagai perlambang pencarian jati diri dan Tuhan: "Siapa yang mengenal dirinya, maka ia akan mengenal Tuhannya."',
    acts: [
      {
        actNumber: 1,
        actTitle: 'Adegan I: Pathet Nem — Siasat di Balairung Astina',
        sceneSetting: 'Jejer Negeri Astina • Pasewakan Prabu Duryudana',
        content: `Di Astina, Prabu Duryudana dihadap Resi Durna, Patih Sengkuni, Adipati Karna, dan Kartamarma. Mereka ingin melemahkan kekuatan Pandawa. Durna lalu memberi tugas kepada muridnya, Werkudara, untuk mencari sangkan paraning dumadi: Kayu Gung Susuhing Angin dan Tirta Pawitra, air kehidupan.

Werkudara diminta pergi ke Gunung Reksamuka di hutan Tikbrasara. Karna tidak setuju dengan siasat itu dan meninggalkan balairung, sementara Duryudana memerintahkan Sengkuni agar para Korawa membuntuti Werkudara.`,
      },
      {
        actNumber: 2,
        actTitle: 'Adegan II: Pathet Nem — Ujian di Gunung Reksamuka',
        sceneSetting: 'Gunung Reksamuka • Padepokan Sokalima',
        content: `Di Gunung Reksamuka, Werkudara diserang dua raksasa. Ia membunuh keduanya, dan mereka menjelma menjadi Batara Indra dan Batara Bayu. Kedua dewa memberinya sebuah cincin dan berkata bahwa ia telah ditipu: Kayu Gung Susuhing Angin dan Tirta Pawitra tidak ada di hutan itu.

Werkudara kembali ke Sokalima dan menanyakannya kepada Durna. Sang guru menjawab bahwa air suci itu berada di Samudra Minangkalbu, di laut selatan. Tanpa ragu, Werkudara pun berangkat.`,
      },
      {
        actNumber: 3,
        actTitle: 'Adegan III: Pathet Sanga — Tangis Dewi Kunti',
        sceneSetting: 'Pertapan Saptaarga • Negeri Amarta',
        content: `Di Saptaarga, Arjuna menghadap Begawan Abiyasa dan menanyakan tipu daya Durna. Abiyasa berpesan bahwa Prabu Kresna-lah yang akan menanganinya. Dalam perjalanan, Arjuna menumpas pasukan raksasa yang menghadangnya.

Di Amarta, Dewi Kunti, Puntadewa, Nakula, dan Sadewa berusaha menahan Werkudara yang hendak ke samudra. Werkudara melepaskan diri, dan Kunti jatuh pingsan. Prabu Kresna datang menyadarkan Kunti, lalu meminta Arjuna mengikutinya.`,
      },
      {
        actNumber: 4,
        actTitle: 'Adegan IV: Pathet Sanga — Sumpah Durna di Sokalima',
        sceneSetting: 'Padepokan Sokalima',
        content: `Atas petunjuk Kresna, Arjuna menghadap Durna dan berkata bahwa ia lebih baik mati daripada hidup tanpa Werkudara. Mendengar itu, Durna tersinggung.

Sang guru pun bersumpah: bila hingga tengah hari Werkudara tidak muncul kembali dari samudra, ia sendiri akan menyusulnya terjun ke laut.`,
      },
      {
        actNumber: 5,
        actTitle: 'Adegan V: Pathet Manyura — Bertemu Dewa Ruci',
        sceneSetting: 'Samudra Minangkalbu',
        content: `Di tepi samudra, para saudara Bayu mencoba mencegahnya, tetapi Werkudara tetap masuk ke laut. Seekor naga, Nemburnawa, membelitnya, dan Werkudara membunuhnya dengan kuku Pancanaka.

Di tengah samudra ia bertemu Dewa Ruci, sosok kerdil serupa dirinya sebesar telapak tangan. Werkudara diminta masuk melalui telinga kirinya, dan di dalamnya terbentang dunia yang luas. Dewa Ruci mengajarkan bahwa air hidup ada di dalam diri manusia sendiri, lalu menunjukkan empat warna: hitam (amarah), merah (nafsu), kuning (keinginan merusak), dan putih (ketenangan sejati). Werkudara pun manunggal dengan diri sejatinya.`,
      },
      {
        actNumber: 6,
        actTitle: 'Adegan VI: Pathet Manyura — Durna Terjun ke Samudra',
        sceneSetting: 'Gebyogan Minangkalbu • Negeri Astina',
        content: `Mengira Werkudara telah tewas, Durna menepati sumpahnya dan terjun ke samudra. Werkudara muncul dari dalam laut, menggendong gurunya ke tepi, dan mereka disambut Arjuna dan Kresna.

Mereka lalu pergi ke istana Astina. Di sana para Korawa menuntut agar Durna dikembalikan kepada mereka, dan Werkudara pun bertarung melawan mereka.`,
      },
    ],
    pituturLuhur: {
      javaneseQuote: 'Ngelmu iku kalakone kanthi laku, lekase lawan kas, tegese kas nyantosani.',
      translation:
        'Ilmu sejati hanya dapat diraih dengan menjalaninya, dimulai dengan kesungguhan, dan kesungguhan itulah yang meneguhkan.',
      moralLesson:
        'Kebenaran sejati tidak ditemukan jauh di luar sana, melainkan di dalam diri sendiri, oleh mereka yang berani menempuh laku dengan sungguh-sungguh.',
    },
    versionNote:
      'Alur mengikuti susunan sepuluh adegan lakon Dewa Ruci dalam Digital Wayang Encyclopedia (Pathet Nem, Sanga, Manyura). Ringkasan lain berdasarkan Serat Dewaruci menyebut gua Candramuka, dua raksasa Rukmuka dan Rukmakala, serta Aji Jalasegara pemberian Batara Bayu. Kalimat narasi dalam buku ini adalah penceritaan ulang Wayang Jawi berdasarkan sumber-sumber tersebut, bukan transkrip pementasan.',
    references: [
      { label: 'Digital Wayang Encyclopedia', detail: 'Lakon "Dewa Ruci": susunan 10 adegan dan daftar tokoh.', url: 'villaorlado.github.io/wayangnetworks', href: 'https://villaorlado.github.io/wayangnetworks/html/lakonPages/Dewa_Ruci.html' },
      { label: 'Wikipedia bahasa Indonesia', detail: '"Dewa Ruci": sumber Yasadipura I dan makna empat warna.', url: 'id.wikipedia.org/wiki/Dewa_Ruci', href: 'https://id.wikipedia.org/wiki/Dewa_Ruci' },
      { label: 'Wikipedia bahasa Indonesia', detail: '"Drona": peran Durna dalam kisah Bima Suci.', url: 'id.wikipedia.org/wiki/Drona', href: 'https://id.wikipedia.org/wiki/Durna' },
    ],
    featured: true,
  },

  // 2. KYAI SEMAR — wayang-1.webp
  {
    id: 'semar-mbangun-kayangan',
    slug: 'semar-mbangun-kayangan',
    tokohSlug: 'kyai-semar',
    title: 'Lakon Semar Mbangun Kayangan',
    javaneseTitle: 'ꦭꦏꦺꦴꦤ꧀ꦱꦼꦩꦂꦩ꧀ꦧꦔꦸꦤ꧀ꦏꦪꦔꦤ꧀',
    category: 'punokawan',
    categoryLabel: 'Punakawan',
    mainCharacter: 'Kyai Semar',
    characterRole: 'Punakawan • Pamong Para Ksatria',
    supportingCharacters: [
      'Prabu Kresna',
      'Prabu Puntadewa',
      'Batara Guru',
      'Batara Narada',
      'Resi Durna',
      'Abimanyu',
      'Antareja',
      'Gatotkaca',
      'Petruk',
      'Gareng',
      'Bagong',
    ],
    castProfiles: [
      { name: 'Kyai Semar', role: 'Penjelmaan Batara Ismaya', description: 'Pamong para Pandawa yang ingin "membangun kahyangan" dengan meminjam pusaka Jamus Kalimasada.' },
      { name: 'Prabu Kresna', role: 'Raja Dwarawati, Penasihat Pandawa', description: 'Mencurigai niat Semar, mengadukannya ke Batara Guru, dan murka ketika tidak didukung.' },
      { name: 'Batara Guru', role: 'Raja Jonggring Saloka', description: 'Adik Semar (Ismaya) yang turun ke Karangkadempel lalu menyadari kekeliruannya.' },
      { name: 'Prabu Puntadewa', role: 'Raja Amarta', description: 'Pemilik Jamus Kalimasada yang akhirnya meminjamkan pusaka itu kepada Semar.' },
    ],
    readingTime: '8 Menit Baca',
    tagline: 'Kahyangan Sejati Dibangun di Dalam Jiwa Para Pemimpin',
    synopsis:
      'Kyai Semar hendak meminjam pusaka Jamus Kalimasada untuk "membangun kahyangan". Prabu Kresna curiga dan mengadukannya ke Batara Guru, hingga lahir sayembara bunga Jati Wasesa. Pada akhirnya terungkap: kahyangan yang dibangun Semar adalah jiwa para pemimpin yang jernih.',
    coverImage: '/images/stories/semar-mbangun-kayangan.webp',
    sulukOpening:
      'Pitutur Jawa • "Memayu hayuning bawana, ambrasta dur hangkara." — memperindah keindahan dunia, memberantas angkara murka.',
    culturalSignificance:
      'Lakon carangan, yakni gubahan para dalang di luar pakem Mahabharata, yang dipentaskan banyak dalang dengan sanggit masing-masing. Kahyangan di sini menjadi perlambang jiwa para pemimpin. Bahkan Kresna yang bijak pun bisa keliru menilai niat tulus seorang abdi.',
    acts: [
      {
        actNumber: 1,
        actTitle: 'Adegan I: Pathet Nem — Pusaka yang Diperebutkan',
        sceneSetting: 'Jejer Negeri Amarta • Pasewakan Prabu Puntadewa',
        content: `Di balairung Amarta, Prabu Puntadewa dihadap Prabu Kresna dan para Pandawa. Datanglah Resi Durna, diutus Prabu Duryudana untuk meminjam pusaka Jamus Kalimasada. Tak lama Petruk menghadap membawa pesan ayahnya, Kyai Semar: pusaka yang sama hendak dipinjam, sebab Semar ingin "mbangun kahyangan".

Kresna curiga. Bagaimana mungkin seorang abdi hendak membangun kahyangan? Ia menolak permintaan itu dan berangkat ke Jonggring Saloka untuk mengadu kepada Batara Guru. Di kedaton, Puntadewa yang gundah melepas busana kebesarannya, mengenakan busana pendeta, lalu memohon petunjuk dewata.`,
      },
      {
        actNumber: 2,
        actTitle: 'Adegan II: Pathet Nem — Sayembara Bunga Jati Wasesa',
        sceneSetting: 'Paseban Njawi Amarta • Padukuhan Karangkadempel',
        content: `Di paseban luar, Gareng, Petruk, dan Bagong bersama Anoman berhadapan dengan Durna, Sengkuni, dan para Korawa. Keributan pecah hingga Werkudara datang melerai. Kresna lalu menetapkan syarat: siapa yang mampu membawa bunga Jati Wasesa, dialah yang berhak meminjam Jamus Kalimasada.

Para punakawan pulang ke Karangkadempel dan melapor kepada Semar. Mendengar sayembara itu, tiga satria muda, yaitu Abimanyu, Antareja, dan Gatotkaca, menyanggupi untuk mencarikan bunga tersebut demi Kyai Semar.`,
      },
      {
        actNumber: 3,
        actTitle: 'Adegan III: Pathet Sanga — Perburuan di Tluki Seta',
        sceneSetting: 'Hutan Belantara • Kerajaan Tluki Seta • Saptapratala',
        content: `Di tengah hutan, Abimanyu dan Gatotkaca dihadang prajurit Tluki Seta. Pertempuran sengit terjadi, dan Abimanyu diculik oleh Sinduragen. Di Tluki Seta, Godakesa yang menyimpan bunga Jati Wasesa menolak menyerahkannya.

Batara Yamadipati, sang penjaga, memutuskan bahwa bunga itu menjadi hak Abimanyu, yang segera membawanya ke Karangkadempel. Jauh di bawah bumi, di Saptapratala, Sang Hyang Antaboga pun menyerahkan bunga Jati Wasesa kepada Antareja.`,
      },
      {
        actNumber: 4,
        actTitle: 'Adegan IV: Pathet Sanga — Murka Kresna di Jonggring Saloka',
        sceneSetting: 'Kahyangan Jonggring Saloka • Balairung Batara Guru',
        content: `Di Jonggring Saloka, Kresna mendesak Batara Guru agar menggagalkan niat Semar. Namun Batara Guru tidak sependapat dengannya. Kresna murka. Ia berubah wujud dalam amarah yang dahsyat hingga para dewa lari ketakutan ke segala penjuru.

Batara Narada datang menenangkan amarah Kresna. Untuk menuntaskan perkara, Batara Guru bersama Narada turun dari kahyangan menuju Karangkadempel, hendak menanyai Semar secara langsung.`,
      },
      {
        actNumber: 5,
        actTitle: 'Adegan V: Pathet Manyura — Kahyangan di Dalam Jiwa',
        sceneSetting: 'Padukuhan Karangkadempel • Semar Menghadapi Batara Guru',
        content: `Di Karangkadempel, Batara Guru dan Narada berbantah dengan Semar tentang niatnya membangun kahyangan. Semar menjelaskan dengan tenang: kahyangan yang ia maksud bukanlah istana di langit, melainkan budi pekerti dan ketenteraman jiwa para Pandawa, para pemimpin yang kelak mengayomi rakyat.

Mendengar penjelasan itu, Batara Guru menyadari kekeliruannya. Ia memohon maaf kepada Semar, Batara Ismaya, kakaknya sendiri, lalu kembali ke kahyangan. Prabu Puntadewa pun meminjamkan Jamus Kalimasada kepada Semar.`,
      },
      {
        actNumber: 6,
        actTitle: 'Adegan VI: Pathet Manyura — Kembalinya Dewi Sri dan Sadana',
        sceneSetting: 'Padukuhan Karangkadempel • Syukuran Para Kawula',
        content: `Bunga Jati Wasesa yang dibawa Abimanyu dan Antareja menjelma menjadi Dewi Sri dan Raden Sadana, lambang kesuburan dan kemakmuran. Godakesa dan Sinduragen pun kembali ke wujud aslinya: Arjuna dan Dewi Kanastren.

Seluruh kawula Karangkadempel bersuka cita menyambut kembalinya Sri dan Sadana. Kahyangan yang dibangun Semar telah berdiri, bukan dari batu dan emas, melainkan dari jiwa para pemimpin yang kembali jernih dan rakyat yang hidup makmur.`,
      },
    ],
    pituturLuhur: {
      javaneseQuote: 'Urip iku urup, dudu mung golek arta lan pangkat nanging migunani marang sesama.',
      translation: 'Hidup itu menyala, bukan semata mencari harta dan jabatan, melainkan berguna memberi terang bagi sesama.',
      moralLesson: 'Kemuliaan sebuah negeri tidak dibangun dari istana megah, melainkan dari jiwa jujur para pemimpinnya.',
    },
    versionNote:
      'Alur mengikuti susunan adegan lakon Semar Mbangun Kahyangan gagrag Surakarta (Pathet Nem, Sanga, Manyura). Setiap dalang memiliki sanggit sendiri. Pada versi Ki Anom Dwijo Kangko, misalnya, Semar menyucikan jiwa Pandawa yang diadu domba Begawan Jati Sampurna. Kalimat narasi dalam buku ini adalah penceritaan ulang Wayang Jawi berdasarkan sumber-sumber tersebut, bukan transkrip pementasan.',
    references: [
      { label: 'Digital Wayang Encyclopedia', detail: 'Susunan 10 adegan dan daftar tokoh lakon.', url: 'villaorlado.github.io/wayangnetworks', href: 'https://villaorlado.github.io/wayangnetworks/html/lakonPages/Semar_mBangun_Kayangan.html' },
      { label: 'Pemprov Jawa Tengah', detail: 'Pementasan Ki Anom Dwijo Kangko, Demak, 2017.', url: 'jatengprov.go.id', href: 'https://jatengprov.go.id/publik/sing-salah-bakal-seleh' },
      { label: 'Jurnal Lakon, ISI Surakarta', detail: '"Asal-Usul Mitos Tokoh Semar" (Ismaya & Manikmaya).', url: 'jurnal.isi-ska.ac.id', href: 'https://jurnal.isi-ska.ac.id/index.php/lakon/article/download/5448/3643/15461' },
      { label: 'Digital Library UIN Sunan Kalijaga', detail: 'Skripsi lakon carangan versi Ki Warseno Slenk.', url: 'digilib.uin-suka.ac.id', href: 'https://digilib.uin-suka.ac.id/id/eprint/39427/1/16410003_BAB-I_ATAU_IV_DAFTAR-PUSTAKA.pdf' },
      { label: 'Jurnal Bastra, Unipa Surabaya', detail: 'Dekonstruksi tokoh Kresna dalam lakon ini.', url: 'jurnal.unipasby.ac.id', href: 'https://jurnal.unipasby.ac.id/bastra/article/download/6977/4648/22992' },
      { label: 'Jurnal Studi Komunikasi, Unitomo', detail: 'Kajian pementasan Ki Hadi Soegito.', url: 'ejournal.unitomo.ac.id', href: 'https://ejournal.unitomo.ac.id/index.php/jsk/article/download/8668/4287' },
      { label: 'Repository Universitas Gadjah Mada', detail: 'Kajian lakon sajian Ki Seno Nugroho.', url: 'etd.repository.ugm.ac.id', href: 'https://etd.repository.ugm.ac.id/home/detail_pencarian_downloadfiles/1615824' },
    ],
    featured: false,
  },

  // 3. SANG ARJUNA — wayang-4.webp
  {
    id: 'arjuna-wiwaha',
    slug: 'arjuna-wiwaha',
    tokohSlug: 'sang-arjuna',
    title: 'Lakon Arjuna Wiwaha',
    javaneseTitle: 'ꦭꦏꦺꦴꦤ꧀ꦲꦂꦗꦸꦤꦮꦶꦮꦲ',
    category: 'mahabharata',
    categoryLabel: 'Mahabharata',
    mainCharacter: 'Sang Arjuna (Permadi)',
    characterRole: 'Satria Pandawa • Penengah Pandawa',
    supportingCharacters: ['Batara Indra', 'Batara Siwa', 'Dewi Supraba', 'Dewi Tilotama', 'Prabu Niwatakawaca', 'Mukasura', 'Matali'],
    castProfiles: [
      { name: 'Sang Arjuna', role: 'Satria yang Bertapa', description: 'Bertapa di Indrakila demi kewajibannya sebagai ksatria, bukan untuk dirinya sendiri.' },
      { name: 'Dewi Supraba', role: 'Bidadari Kahyangan', description: 'Bidadari yang menyingkap rahasia kesaktian Niwatakawaca.' },
      { name: 'Prabu Niwatakawaca', role: 'Raja Raksasa', description: 'Mengancam kahyangan dan hanya dapat dikalahkan oleh manusia.' },
      { name: 'Batara Siwa', role: 'Menyamar sebagai Pemburu', description: 'Menguji Arjuna lalu menganugerahkan panah Pasupati.' },
    ],
    readingTime: '8 Menit Baca',
    tagline: 'Tapa Arjuna di Indrakila, Panah Pasupati, dan Runtuhnya Niwatakawaca',
    synopsis:
      'Arjuna bertapa di Gunung Indrakila dan lolos dari godaan tujuh bidadari. Setelah menerima panah Pasupati dari Batara Siwa, ia diutus para dewa menumpas Prabu Niwatakawaca, raja raksasa yang hanya dapat dikalahkan manusia, berkat siasat Dewi Supraba yang menyingkap rahasia kesaktiannya.',
    coverImage: '/images/arjuna-wiwaha-babak-1-full.webp',
    sulukOpening: '',
    culturalSignificance:
      'Bersumber dari Kakawin Arjunawiwaha karya Mpu Kanwa, yang digubah sekitar tahun 1030 pada masa Raja Airlangga di Jawa Timur dan diperkirakan berdasar pada Wanaparwa. Kisahnya menekankan keteguhan batin seorang ksatria yang bertapa demi dharma, bukan demi dirinya sendiri.',
    acts: [
      {
        actNumber: 1,
        actTitle: 'Adegan I: Pathet Nem — Godaan Tujuh Bidadari',
        sceneSetting: 'Gunung Indrakila • Pertapaan Arjuna',
        content: `Dalam masa pembuangan bersama saudara-saudaranya, Arjuna bertapa di Gunung Indrakila. Para dewa mengutus tujuh bidadari untuk menggodanya: Supraba, Tilotama, Warsiki, Surendra, Gagarmayang, Tunjungbiru, dan Lenglengmulat.

Dengan segala kecantikan dan rayuan, mereka mencoba menggoyahkan tapanya. Namun Arjuna tetap teguh, dan para bidadari kembali ke kahyangan tanpa hasil.`,
      },
      {
        actNumber: 2,
        actTitle: 'Adegan II: Pathet Nem — Resi Tua dari Kahyangan',
        sceneSetting: 'Gunung Indrakila',
        content: `Batara Indra datang menyamar sebagai seorang resi tua yang bungkuk dan pelupa, lalu mengajak Arjuna berbincang tentang ajaran hidup. Arjuna menjelaskan bahwa ia bertapa bukan untuk dirinya sendiri, melainkan menjalankan kewajibannya sebagai ksatria: membantu Yudistira merebut kembali kerajaannya.

Puas dengan jawaban itu, Indra menampakkan wujud aslinya dan meramalkan bahwa Batara Siwa akan berkenan kepada Arjuna.`,
      },
      {
        actNumber: 3,
        actTitle: 'Adegan III: Pathet Sanga — Babi Hutan dan Sang Pemburu',
        sceneSetting: 'Hutan Gunung Indrakila',
        content: `Raja raksasa mengirim Muka, raksasa yang menjelma babi hutan, untuk mengganggu Arjuna. Arjuna memanahnya. Pada saat yang sama, seorang pemburu Kirata juga memanah babi itu, dan kedua anak panah menyatu di tubuhnya.

Keduanya bertengkar lalu bertarung, dan Arjuna hampir kalah. Sang pemburu ternyata Batara Siwa yang menyamar. Siwa menampakkan diri, menganugerahkan panah Pasupati kepada Arjuna, lalu menghilang.`,
      },
      {
        actNumber: 4,
        actTitle: 'Adegan IV: Pathet Sanga — Siasat Dewi Supraba',
        sceneSetting: 'Kahyangan • Istana Niwatakawaca',
        content: `Prabu Niwatakawaca, raja raksasa, mengancam kahyangan, dan hanya manusia yang dapat mengalahkannya. Batara Indra mengutus Supraba dan Tilotama untuk meminta bantuan Arjuna, dan Arjuna bersedia.

Dengan aji yang membuatnya tak terlihat, Arjuna menyertai Supraba masuk ke istana. Supraba, yang telah lama didambakan Niwatakawaca, berpura-pura menyerah dan merayunya. Sang raja pun membuka rahasia: kesaktiannya, anugerah Batara Rudra, terletak di ujung lidahnya.`,
      },
      {
        actNumber: 5,
        actTitle: 'Adegan V: Pathet Manyura — Runtuhnya Niwatakawaca',
        sceneSetting: 'Lereng Selatan Himalaya',
        content: `Mendengar rahasia itu, Arjuna merusak gerbang istana dan Supraba melarikan diri bersamanya. Perang besar pun pecah di lereng selatan Himalaya.

Di tengah pertempuran, panah Arjuna menembus mulut Niwatakawaca tepat di ujung lidahnya, dan sang raja raksasa tewas. Para dewa yang gugur dihidupkan kembali dengan tirta amerta.`,
      },
      {
        actNumber: 6,
        actTitle: 'Adegan VI: Pathet Manyura — Tujuh Hari di Kahyangan',
        sceneSetting: 'Kahyangan Batara Indra',
        content: `Sebagai anugerah, Arjuna tinggal tujuh hari di kahyangan, yang sama dengan tujuh bulan di bumi. Ia dinikahkan dengan tujuh bidadari, diantar oleh Menaka: Supraba lebih dahulu, kemudian Tilotama, lalu bidadari lainnya.

Setelah tujuh bulan, Arjuna pamit. Matali mengantarnya pulang dengan kereta kahyangan, diiringi ratapan para bidadari yang ditinggalkannya.`,
      },
    ],
    pituturLuhur: {
      javaneseQuote: 'Aja kagetan, aja gumunan, aja dumeh.',
      translation: 'Jangan mudah terkejut, jangan mudah terpesona, dan jangan mentang-mentang.',
      moralLesson: 'Batin yang teguh dan niat yang lurus membuat godaan seberat apa pun tidak menggoyahkan langkah.',
    },
    versionNote:
      'Alur mengikuti Kakawin Arjunawiwaha karya Mpu Kanwa sebagaimana diringkas Wikipedia. Ringkasan itu menyebut Gunung Indrakila sebagai tempat bertapa, sementara bagian pengantarnya menyebut Mahameru. Dalam pedalangan, kisah tapa Arjuna ini dipentaskan dengan sanggit masing-masing dalang. Kalimat narasi dalam buku ini adalah penceritaan ulang Wayang Jawi berdasarkan sumber tersebut, bukan transkrip pementasan.',
    references: [
      { label: 'Wikipedia bahasa Indonesia', detail: '"Kakawin Arjunawiwaha": pengarang, masa, dan alur kisah.', url: 'id.wikipedia.org/wiki/Kakawin_Arjunawiwaha', href: 'https://id.wikipedia.org/wiki/Kakawin_Arjunawiwaha' },
    ],
    featured: false,
  },

  // 4. SANG GATOTKACA — wayang-5.webp
  {
    id: 'gatotkaca-gugur',
    slug: 'gatotkaca-gugur',
    tokohSlug: 'sang-gatotkaca',
    title: 'Lakon Gatotkaca Gugur',
    javaneseTitle: 'ꦭꦏꦺꦴꦤ꧀ꦒꦠꦺꦴꦠ꧀ꦏꦕꦒꦸꦒꦸꦂ',
    category: 'mahabharata',
    categoryLabel: 'Mahabharata',
    mainCharacter: 'Sang Gatotkaca',
    characterRole: 'Satria Pringgadani • Putra Bima',
    supportingCharacters: ['Adipati Karna', 'Kalabendana', 'Batara Surya', 'Brajalamadan', 'Brajawikalpa', 'Lembusa', 'Lembusura', 'Lembusana'],
    castProfiles: [
      { name: 'Sang Gatotkaca', role: 'Satria Pringgadani', description: 'Diutus berperang di malam hari karena Kotang Antrakusuma-nya memancarkan cahaya.' },
      { name: 'Adipati Karna', role: 'Senapati Korawa', description: 'Pemegang senjata Kontawijaya yang dilepaskan ke arah Gatotkaca.' },
      { name: 'Kalabendana', role: 'Paman Gatotkaca', description: 'Tewas di tangan Gatotkaca, lalu arwahnya datang menjemput ajal keponakannya.' },
    ],
    readingTime: '6 Menit Baca',
    tagline: 'Malam Terakhir Satria Pringgadani di Medan Baratayuda',
    synopsis:
      'Pada malam hari ke-14 Baratayuda, Gatotkaca diutus menghadapi serangan Korawa. Ia berhadapan dengan Karna dan senjata Kontawijaya, dan ajalnya dijemput arwah Kalabendana, paman yang dulu tewas di tangannya. Jasadnya pun dilemparkan hingga menghancurkan kereta Karna.',
    coverImage: '/images/stories/gatotkaca-gugur.webp',
    sulukOpening: '',
    culturalSignificance:
      'Gugurnya Gatotkaca dalam pedalangan Jawa berbeda dari Mahabharata India. Di India, Gatotkaca tewas oleh senjata Vasavishakti, dan tubuhnya yang membesar menimpa ribuan prajurit Korawa. Versi Jawa menghadirkan arwah Kalabendana sebagai penjemput ajal, sehingga lakon ini juga berbicara tentang buah perbuatan di masa lalu.',
    acts: [
      {
        actNumber: 1,
        actTitle: 'Adegan I: Pathet Nem — Kematian Kalabendana',
        sceneSetting: 'Sebelum Baratayuda • Kisah Masa Lalu',
        content: `Sebelum Baratayuda, Gatotkaca melakukan kesalahan yang kelak menentukan nasibnya. Pamannya, Kalabendana, hendak membawa pulang Abimanyu dari pernikahannya dengan Utari.

Dalam amarah, Gatotkaca memukul kepala Kalabendana, dan sang paman tewas. Peristiwa itu kelak kembali menemuinya di medan perang.`,
      },
      {
        actNumber: 2,
        actTitle: 'Adegan II: Pathet Sanga — Perang di Malam Hari',
        sceneSetting: 'Medan Baratayuda • Malam Hari ke-14',
        content: `Pada hari ke-14 Baratayuda, setelah Jayadrata gugur, para Korawa menyerang di malam hari. Pandawa mengutus Gatotkaca, sebab Kotang Antrakusuma yang dikenakannya memancarkan cahaya terang di tengah gelap.

Gatotkaca mengamuk dan menewaskan Lembusa, sekutu Korawa. Namun kedua pamannya, Brajalamadan dan Brajawikalpa, gugur di tangan Lembusura dan Lembusana.`,
      },
      {
        actNumber: 3,
        actTitle: 'Adegan III: Pathet Sanga — Konta di Tangan Karna',
        sceneSetting: 'Medan Baratayuda',
        content: `Gatotkaca akhirnya berhadapan dengan Adipati Karna, pemegang senjata Kontawijaya. Gatotkaca menciptakan seribu kembaran dirinya hingga Karna kebingungan.

Atas petunjuk Batara Surya, Karna menemukan Gatotkaca yang asli dan melepaskan Konta. Gatotkaca mencoba menghindar dengan terbang setinggi-tingginya. Di angkasa, arwah Kalabendana muncul, menangkap Kontawijaya, dan menyampaikan bahwa ajal Gatotkaca telah ditetapkan malam itu.`,
      },
      {
        actNumber: 4,
        actTitle: 'Adegan IV: Pathet Manyura — Jasad yang Menghancurkan Kereta Karna',
        sceneSetting: 'Medan Baratayuda',
        content: `Gatotkaca menerima takdirnya dan meminta agar jasadnya tetap berguna untuk membinasakan musuh. Kalabendana menyanggupi, lalu menikamkan Konta ke pusarnya. Senjata itu menyatu dengan sarungnya, kayu mastaba, yang tersimpan di perut Gatotkaca.

Arwah Kalabendana melemparkan jasad Gatotkaca ke arah Karna. Karna melompat menyelamatkan diri, tetapi keretanya hancur tertimpa jasad itu, dan serpihannya menewaskan para prajurit Korawa di sekitarnya.`,
      },
    ],
    pituturLuhur: {
      javaneseQuote: 'Sepi ing pamrih, rame ing gawe.',
      translation: 'Sunyi dari pamrih pribadi, ramai dalam berkarya.',
      moralLesson: 'Pengorbanan yang tulus tetap memberi makna, bahkan setelah raga tiada.',
    },
    versionNote:
      'Alur mengikuti versi pedalangan Jawa sebagaimana dirangkum Wikipedia, yang juga mencatat versi Mahabharata India sebagai pembanding. Dalam pembagian lakon Baratayuda di Jawa, episode ini juga dikenal sebagai Suluhan. Kalimat narasi dalam buku ini adalah penceritaan ulang Wayang Jawi berdasarkan sumber-sumber tersebut, bukan transkrip pementasan.',
    references: [
      { label: 'Wikipedia bahasa Indonesia', detail: '"Gatotkaca": versi Jawa dan versi Mahabharata kematiannya.', url: 'id.wikipedia.org/wiki/Gatotkaca', href: 'https://id.wikipedia.org/wiki/Gatotkaca' },
      { label: 'Neliti', detail: 'Kajian "Baratayuda Suluhan: Gatutkaca Gugur".', url: 'media.neliti.com', href: 'https://media.neliti.com/media/publications/64367-ID-baratayuda-suluhan-gatutkaca-gugur-sebag.pdf' },
    ],
    featured: false,
  },

  // 5. KYAI PETRUK — wayang-2.webp
  {
    id: 'petruk-dadi-ratu',
    slug: 'petruk-dadi-ratu',
    tokohSlug: 'kyai-petruk',
    title: 'Lakon Petruk Dadi Ratu',
    javaneseTitle: 'ꦭꦏꦺꦴꦤ꧀ꦥꦺꦠꦿꦸꦏ꧀ꦢꦢꦶꦫꦠꦸ',
    category: 'punokawan',
    categoryLabel: 'Punakawan',
    mainCharacter: 'Kyai Petruk',
    characterRole: 'Punakawan • Prabu Welgeduwelbeh',
    supportingCharacters: ['Dewi Mustakaweni', 'Prabu Puntadewa', 'Nala Gareng (Prabu Pandupragola)', 'Bagong', 'Kyai Semar'],
    castProfiles: [
      { name: 'Kyai Petruk', role: 'Prabu Welgeduwelbeh', description: 'Abdi yang naik takhta berkat kesaktian pusaka Jamus Kalimasada.' },
      { name: 'Dewi Mustakaweni', role: 'Putri Niwatakawaca', description: 'Mencuri Jamus Kalimasada dengan menyamar sebagai Gatotkaca.' },
      { name: 'Nala Gareng', role: 'Prabu Pandupragola', description: 'Kakak Petruk yang juga menyamar menjadi raja.' },
      { name: 'Bagong', role: 'Bungsu Punakawan', description: 'Yang akhirnya menjatuhkan Prabu Welgeduwelbeh.' },
    ],
    readingTime: '5 Menit Baca',
    tagline: 'Ketika Seorang Abdi Duduk di Singgasana Berkat Pusaka Curian',
    synopsis:
      'Jamus Kalimasada dicuri Dewi Mustakaweni dan menjadi rebutan. Di tengah kekacauan, Petruk menyembunyikan pusaka itu dan dengan kesaktiannya menjadi raja bergelar Prabu Welgeduwelbeh, hingga Bagong menjatuhkannya dan pusaka kembali kepada Prabu Puntadewa.',
    coverImage: '/images/stories/petruk-dadi-ratu.webp',
    sulukOpening: '',
    culturalSignificance:
      'Lakon carangan ini kerap dibaca sebagai sindiran tentang rakyat kecil yang tiba-tiba berkuasa dan tentang kekuasaan yang lahir dari pusaka curian. Ada yang menyebutnya lahir sebagai kritik terselubung terhadap penjajah Belanda, dan kajian lain membacanya sebagai simbol perlawanan raja-raja Jawa.',
    acts: [
      {
        actNumber: 1,
        actTitle: 'Adegan I: Pathet Nem — Pencurian Jamus Kalimasada',
        sceneSetting: 'Negeri Amarta',
        content: `Dewi Mustakaweni, putri Prabu Niwatakawaca dari negeri Imantaka, menyusup ke Amarta dengan menyamar sebagai kerabat Pandawa, yakni Gatotkaca. Dengan penyamaran itu ia berhasil mencuri pusaka Kyai Jamus Kalimasada milik Prabu Puntadewa.

Sejak itu, Kalimasada menjadi rebutan di antara kedua negeri.`,
      },
      {
        actNumber: 2,
        actTitle: 'Adegan II: Pathet Nem — Pusaka di Tangan Petruk',
        sceneSetting: 'Di Tengah Perebutan Kalimasada',
        content: `Di tengah kekacauan perebutan itu, Petruk berhasil mengambil Jamus Kalimasada dan menyembunyikannya. Pusaka itu memberinya kesaktian yang luar biasa.

Dengan kekuatan Kalimasada, Petruk naik takhta di Kerajaan Lojitengara dan bergelar Prabu Welgeduwelbeh. Abdi yang biasa melayani kini duduk di singgasana.`,
      },
      {
        actNumber: 3,
        actTitle: 'Adegan III: Pathet Sanga — Dua Raja Punakawan',
        sceneSetting: 'Lojitengara • Tracanggribig',
        content: `Sebagai raja, Welgeduwelbeh berhadapan dengan Prabu Pandupragola, raja Tracanggribig. Welgeduwelbeh mampu membuka rahasia raja itu: Pandupragola tidak lain adalah kakaknya sendiri, Nala Gareng.

Dua abdi Kyai Semar yang sama-sama menyamar menjadi raja kini saling berhadapan.`,
      },
      {
        actNumber: 4,
        actTitle: 'Adegan IV: Pathet Manyura — Bagong Menjatuhkan Welgeduwelbeh',
        sceneSetting: 'Akhir Penyamaran',
        content: `Akhirnya Bagong yang menjatuhkan Prabu Welgeduwelbeh. Rahasianya terbongkar, dan sang raja kembali menjadi Petruk.

Jamus Kalimasada dikembalikan kepada pemiliknya, Prabu Puntadewa, dan Petruk kembali menjadi abdi seperti sediakala.`,
      },
    ],
    pituturLuhur: {
      javaneseQuote: 'Aja adigang, adigung, adiguna.',
      translation: 'Jangan mengandalkan kekuatan, kebesaran, dan kepandaian untuk berbuat semena-mena.',
      moralLesson: 'Kekuasaan yang diraih dengan cara yang salah tidak akan bertahan, dan setiap orang pada akhirnya kembali kepada jati dirinya.',
    },
    versionNote:
      'Alur mengikuti ringkasan Wikipedia tentang Petruk. Sumber berbeda soal nama negeri: halaman Petruk menyebut Lojitengara dan Tracanggribig, sedangkan halaman Gareng menyebut Paranggumiwayang dan menuturkan Pandupragola yang mengalahkan Welgeduwelbeh. Tiap dalang memiliki sanggit sendiri. Kalimat narasi dalam buku ini adalah penceritaan ulang Wayang Jawi berdasarkan sumber-sumber tersebut, bukan transkrip pementasan.',
    references: [
      { label: 'Wikipedia bahasa Indonesia', detail: '"Petruk": kisah Petruk Dadi Ratu dan asal-usul Petruk.', url: 'id.wikipedia.org/wiki/Petruk', href: 'https://id.wikipedia.org/wiki/Petruk' },
      { label: 'Wikipedia bahasa Indonesia', detail: '"Gareng": Prabu Pandupragola dan Welgeduwelbeh.', url: 'id.wikipedia.org/wiki/Gareng', href: 'https://id.wikipedia.org/wiki/Gareng' },
      { label: 'Wikipedia bahasa Inggris', detail: '"Petruk": lakon sebagai kritik terselubung pada masa kolonial.', url: 'en.wikipedia.org/wiki/Petruk', href: 'https://en.wikipedia.org/wiki/Petruk' },
      { label: 'Jurnal Lakon, ISI Surakarta', detail: '"Petruk Dadi Ratu Simbol Perlawanan Raja-Raja Jawa".', url: 'jurnal.isi-ska.ac.id', href: 'https://jurnal.isi-ska.ac.id/index.php/lakon/article/view/6347' },
    ],
    featured: false,
  },

  // 6. KYAI BAGONG — wayang-3.webp
  {
    id: 'bagong-kembar',
    slug: 'bagong-kembar',
    tokohSlug: 'kyai-bagong',
    title: 'Kisah Lahirnya Bagong',
    javaneseTitle: 'ꦭꦲꦶꦫꦺꦧꦒꦺꦴꦁ',
    category: 'punokawan',
    categoryLabel: 'Punakawan',
    mainCharacter: 'Kyai Bagong',
    characterRole: 'Punakawan • Bayangan Kyai Semar',
    supportingCharacters: ['Kyai Semar', 'Togog', 'Bilung', 'Sang Hyang Tunggal', 'Resi Manumanasa'],
    castProfiles: [
      { name: 'Kyai Bagong', role: 'Bungsu Punakawan', description: 'Lahir dari bayangan Semar; jenaka, lugu, dan setia.' },
      { name: 'Kyai Semar', role: 'Batara Ismaya', description: 'Memilih bayangan sebagai sahabat sejati manusia.' },
      { name: 'Togog', role: 'Kakak Semar', description: 'Memilih hasrat, yang menjelma menjadi Bilung.' },
    ],
    readingTime: '4 Menit Baca',
    tagline: 'Bayangan Kyai Semar yang Menjelma Menjadi Sahabat Paling Setia',
    synopsis:
      'Ketika Semar dan Togog memohon teman kepada Sang Hyang Tunggal, keduanya ditanya apa sahabat sejati manusia. Togog menjawab hasrat, Semar menjawab bayangan. Bayangan Semar itulah yang menjelma menjadi Bagong.',
    coverImage: '/images/tokoh/wayang-3.webp',
    sulukOpening: '',
    culturalSignificance:
      'Dalam tradisi gagrag Yogyakarta punakawan berjumlah empat dengan Bagong, sementara gagrag Surakarta mengenal tiga. Para dalang juga memakai Bagong untuk menyindir kekuasaan, termasuk pada masa VOC. Di Jawa Timur, asal-usul Bagong dituturkan dalam lakon Adeg\'e Khayangan Suralaya.',
    acts: [
      {
        actNumber: 1,
        actTitle: 'Adegan I: Pathet Nem — Permohonan Dua Putra',
        sceneSetting: 'Kahyangan • Di Hadapan Sang Hyang Tunggal',
        content: `Togog dan Semar menghadap ayah mereka, Sang Hyang Tunggal, memohon diberi teman dalam menjalankan tugas di dunia. Sang Hyang Tunggal balik bertanya: apakah sahabat sejati manusia?

Togog menjawab, "hasrat." Semar menjawab, "bayangan."`,
      },
      {
        actNumber: 2,
        actTitle: 'Adegan II: Pathet Sanga — Bayangan yang Menjadi Manusia',
        sceneSetting: 'Kahyangan',
        content: `Permohonan itu dikabulkan. Hasrat Togog menjelma menjadi Bilung, seorang cebol yang menemaninya. Bayangan Semar menjelma menjadi Bagong.

Sejak saat itu, ke mana pun Semar pergi, Bagong selalu ada di sampingnya, sebagaimana bayangan yang tak pernah lepas dari pemiliknya.`,
      },
      {
        actNumber: 3,
        actTitle: 'Adegan III: Pathet Manyura — Versi Lain: Kesepian Semar',
        sceneSetting: 'Pertapaan Resi Manumanasa',
        content: `Versi lain menuturkan bahwa Semar mengabdi kepada Resi Manumanasa dan merasa kesepian. Sang resi berkata bahwa teman yang paling setia adalah bayangannya sendiri. Bayangan itu pun menjelma menjadi manusia, dan diberi nama Bagong karena wataknya yang jenaka dan semaunya sendiri.

Sejak itu Bagong menjadi bungsu para punakawan. Dalam lakon Petruk Dadi Ratu, Bagong pula yang menjatuhkan Prabu Welgeduwelbeh dan mengembalikan Petruk kepada jati dirinya.`,
      },
    ],
    pituturLuhur: {
      javaneseQuote: 'Sapa jujur bakal mujur.',
      translation: 'Siapa yang jujur akan beruntung.',
      moralLesson: 'Kesetiaan dan kejujuran yang lugu sering kali lebih kuat daripada kepandaian.',
    },
    versionNote:
      'Kisah ini menggantikan judul sebelumnya, Bagong Kembar. Bagong Kembar memang dikenal sebagai lakon carangan, tetapi alurnya tidak kami temukan dalam sumber tertulis, sehingga diganti dengan asal-usul Bagong yang terdokumentasi. Ada dua versi kelahiran Bagong, dan keduanya disajikan di sini. Kalimat narasi dalam buku ini adalah penceritaan ulang Wayang Jawi berdasarkan sumber-sumber tersebut, bukan transkrip pementasan.',
    references: [
      { label: 'Wikipedia bahasa Indonesia', detail: '"Bagong": dua versi asal-usul dan peran Bagong.', url: 'id.wikipedia.org/wiki/Bagong', href: 'https://id.wikipedia.org/wiki/Bagong' },
      { label: 'Wikipedia bahasa Indonesia', detail: '"Petruk": Bagong menjatuhkan Prabu Welgeduwelbeh.', url: 'id.wikipedia.org/wiki/Petruk', href: 'https://id.wikipedia.org/wiki/Petruk' },
    ],
    featured: false,
  },

  // 7. NALA GARENG — wayang-6.webp
  {
    id: 'nala-gareng-meguru',
    slug: 'nala-gareng-meguru',
    tokohSlug: 'nala-gareng',
    title: 'Kisah Bambang Sukodadi (Asal-usul Nala Gareng)',
    javaneseTitle: 'ꦧꦩ꧀ꦧꦁꦱꦸꦏꦺꦴꦢꦢꦶ',
    category: 'punokawan',
    categoryLabel: 'Punakawan',
    mainCharacter: 'Nala Gareng',
    characterRole: 'Punakawan • Putra Sulung Kyai Semar',
    supportingCharacters: ['Bambang Pecruk Panyukilan (Petruk)', 'Kyai Semar', 'Bagong', 'Begawan Salantara'],
    castProfiles: [
      { name: 'Nala Gareng', role: 'Bambang Sukodadi', description: 'Satria tampan yang sombong, lalu menjadi putra sulung Semar.' },
      { name: 'Petruk', role: 'Bambang Pecruk Panyukilan', description: 'Putra Begawan Salantara yang gemar bercanda dan berkelahi.' },
      { name: 'Kyai Semar', role: 'Janggan Smarasanta', description: 'Melerai keduanya dan mengangkat mereka menjadi anak.' },
    ],
    readingTime: '4 Menit Baca',
    tagline: 'Kesombongan yang Berakhir di Hadapan Kebijaksanaan Semar',
    synopsis:
      'Bambang Sukodadi, satria tampan dari Pertapan Bluluktiba, bertarung dengan Bambang Pecruk Panyukilan hingga wajah keduanya rusak. Semar dan Bagong melerai mereka, dan keduanya memohon mengabdi: Sukodadi menjadi Nala Gareng dan Panyukilan menjadi Petruk.',
    coverImage: '/images/nala-gareng-babak-1-full.webp',
    sulukOpening: '',
    culturalSignificance:
      'Gareng sudah muncul dalam Kakawin Gatotkacasraya karya Mpu Panuluh dari masa Kadiri. Kisah pertemuan Gareng dan Petruk dengan Semar dituturkan dalam lakon Batara Ismaya Krama. Cacat di tubuh Gareng dibaca sebagai pesan agar berhati-hati dalam bertindak.',
    acts: [
      {
        actNumber: 1,
        actTitle: 'Adegan I: Pathet Nem — Satria dari Bluluktiba',
        sceneSetting: 'Pertapan Bluluktiba',
        content: `Nala Gareng semula adalah Bambang Sukodadi, satria tampan dan sakti dari Pertapan Bluluktiba. Karena merasa tak terkalahkan, ia menjadi sombong dan menantang setiap satria yang ditemuinya untuk bertanding.

Di tempat lain hidup Bambang Pecruk Panyukilan, putra Begawan Salantara, raja gandarwa yang bertapa di tengah laut. Ia pun gemar bercanda dan berkelahi.`,
      },
      {
        actNumber: 2,
        actTitle: 'Adegan II: Pathet Sanga — Perkelahian Dua Satria',
        sceneSetting: 'Dalam Perjalanan',
        content: `Selepas bertapa, Bambang Sukodadi bertemu Bambang Pecruk Panyukilan. Sebuah salah paham membuat keduanya bertarung. Tak ada yang menang, dan perkelahian itu terus berlangsung hingga wajah keduanya rusak.

Yang tersisa dari satria tampan itu adalah rupa yang buruk: hidung bulat, tangan cekot, kaki pincang, dan mata juling.`,
      },
      {
        actNumber: 3,
        actTitle: 'Adegan III: Pathet Manyura — Mengabdi kepada Semar',
        sceneSetting: 'Dilerai Semar dan Bagong',
        content: `Janggan Smarasanta, yakni Semar, bersama Bagong datang melerai keduanya dan memberi nasihat. Terkesan oleh kebijaksanaannya, kedua satria memohon untuk mengabdi dan diangkat menjadi anak.

Bambang Sukodadi menjadi Nala Gareng, putra sulung Semar, dan Pecruk Panyukilan menjadi Petruk. Cacat di tubuh Gareng dibaca sebagai pesan: berhati-hatilah dalam bertindak dan jangan mengambil yang bukan milik sendiri.`,
      },
    ],
    pituturLuhur: {
      javaneseQuote: 'Aja rumangsa bisa, nanging bisaa rumangsa.',
      translation: 'Jangan merasa paling bisa, tetapi bisalah merasa dan tahu diri.',
      moralLesson: 'Kesombongan merusak diri sendiri; kerendahan hati membuka jalan untuk berguru.',
    },
    versionNote:
      'Nama asli Gareng berbeda-beda di tiap sumber: Bambang Sukodadi, Sukasti, atau Sukakadi. Kisah ini mengikuti ringkasan Wikipedia tentang Gareng dan Petruk, yang menyebut peristiwa ini terjadi dalam lakon Batara Ismaya Krama. Kalimat narasi dalam buku ini adalah penceritaan ulang Wayang Jawi berdasarkan sumber-sumber tersebut, bukan transkrip pementasan.',
    references: [
      { label: 'Wikipedia bahasa Indonesia', detail: '"Gareng": Bambang Sukodadi dan makna cacat tubuhnya.', url: 'id.wikipedia.org/wiki/Gareng', href: 'https://id.wikipedia.org/wiki/Gareng' },
      { label: 'Wikipedia bahasa Indonesia', detail: '"Petruk": Pecruk Panyukilan dan lakon Batara Ismaya Krama.', url: 'id.wikipedia.org/wiki/Petruk', href: 'https://id.wikipedia.org/wiki/Petruk' },
    ],
    featured: false,
  },

  // 8. PRABU RAHWANA — wayang-8.webp
  {
    id: 'prabu-rahwana-sirna',
    slug: 'prabu-rahwana-sirna',
    tokohSlug: 'prabu-rahwana',
    title: 'Sirnaning Dasamuka',
    javaneseTitle: 'ꦱꦶꦂꦤꦤꦶꦁꦢꦱꦩꦸꦏ',
    category: 'ramayana',
    categoryLabel: 'Ramayana',
    mainCharacter: 'Prabu Rahwana (Dasamuka)',
    characterRole: 'Raja Alengka • Pemilik Aji Pancasona',
    supportingCharacters: ['Prabu Rama', 'Anoman', 'Dewi Sinta', 'Dewi Trijata', 'Indrajit'],
    castProfiles: [
      { name: 'Prabu Dasamuka', role: 'Raja Alengka', description: 'Menawan Dewi Sinta dan tak dapat mati berkat Aji Pancasona.' },
      { name: 'Prabu Rama', role: 'Titisan Wisnu', description: 'Datang ke Alengka untuk merebut kembali Dewi Sinta.' },
      { name: 'Anoman', role: 'Utusan Rama', description: 'Membakar Alengka dan akhirnya menimbun Dasamuka dengan gunung.' },
      { name: 'Dewi Sinta', role: 'Permaisuri Rama', description: 'Ditawan di Taman Masoka, Alengka.' },
    ],
    readingTime: '6 Menit Baca',
    tagline: 'Alengka Terbakar dan Raja yang Harus Ditimbun Gunung',
    synopsis:
      'Anoman menemui Dewi Sinta di Taman Masoka dan membakar Alengka. Dalam perang besar, Dasamuka terus bangkit berkat Aji Pancasona, hingga ia terkena pusaka Prabu Rama dan ditimbun gunung oleh Anoman agar tak bangkit lagi.',
    coverImage: '/images/stories/anoman-obong.webp',
    sulukOpening: '',
    culturalSignificance:
      'Kisah ini bersumber dari Ramayana. Dalam Ramayana, Rahwana tewas oleh Brahmastra yang menembus dadanya. Pedalangan Jawa menuturkan akhir yang berbeda: karena kesaktiannya, Dasamuka harus ditimbun gunung oleh Anoman agar tidak bangkit lagi.',
    acts: [
      {
        actNumber: 1,
        actTitle: 'Adegan I: Pathet Nem — Utusan di Taman Masoka',
        sceneSetting: 'Negeri Alengka • Taman Masoka',
        content: `Dewi Sinta ditawan Prabu Dasamuka di Taman Masoka, ditemani Dewi Trijata. Anoman, utusan Prabu Rama, berhasil menemuinya dan menunjukkan cincin Rama sebagai bukti.

Sinta menitipkan tanda balasan untuk Rama. Sebelum pulang, Anoman ingin mengukur kekuatan Alengka.`,
      },
      {
        actNumber: 2,
        actTitle: 'Adegan II: Pathet Sanga — Alengka Terbakar',
        sceneSetting: 'Istana dan Alun-alun Alengka',
        content: `Anoman mengamuk dan merusak isi istana. Indrajit menghadangnya dan melepaskan panah Nagapasa; Anoman berpura-pura tak berdaya dan dibawa menghadap Dasamuka, yang memerintahkan agar ia dibakar.

Namun Anoman tidak terbakar. Ia justru membawa kobaran api itu melompat dari bangunan ke bangunan, hingga seluruh Alengka terbakar, kecuali taman tempat Sinta ditawan.`,
      },
      {
        actNumber: 3,
        actTitle: 'Adegan III: Pathet Sanga — Aji Pancasona',
        sceneSetting: 'Medan Perang Alengka',
        content: `Perang besar pecah antara Prabu Rama dan Prabu Dasamuka, dan keduanya sama-sama sakti. Dasamuka memiliki Aji Pancasona, kesaktian yang membuatnya tak dapat mati meski tubuhnya hancur.

Berkali-kali Dasamuka roboh, dan berkali-kali pula ia bangkit kembali.`,
      },
      {
        actNumber: 4,
        actTitle: 'Adegan IV: Pathet Manyura — Ditimbun Gunung',
        sceneSetting: 'Alengka',
        content: `Menurut tradisi pedalangan, Dasamuka akhirnya terkena pusaka sakti Prabu Rama, panah Guwawijaya. Agar ia tak bangkit lagi, Anoman menimbun tubuhnya dengan gunung.

Dalam sanggit Ki Timbul Hadiprayitno, Dasamuka terkena panah Kyai Gandrung, terjepit dua gunung karang, lalu ditimbun Anoman dengan Gunung Ngungrungan.`,
      },
    ],
    pituturLuhur: {
      javaneseQuote: 'Suradira jayaningrat lebur dening pangastuti.',
      translation: 'Segala keberanian, kekuasaan, dan kejayaan akan luluh oleh kelembutan dan kebaikan budi.',
      moralLesson: 'Angkara murka sekuat apa pun pada akhirnya runtuh oleh kebenaran.',
    },
    versionNote:
      'Bagian Anoman di Alengka mengikuti ringkasan lakon Banjaran Sinta dalam jurnal Wayang Nusantara. Akhir Dasamuka mengikuti tradisi pedalangan yang dicatat jurnal yang sama, beserta sanggit Ki Timbul Hadiprayitno. Taman tempat Sinta ditawan juga disebut Taman Argasoka. Kalimat narasi dalam buku ini adalah penceritaan ulang Wayang Jawi berdasarkan sumber-sumber tersebut, bukan transkrip pementasan.',
    references: [
      { label: 'Jurnal Wayang Nusantara, ISI Yogyakarta', detail: 'Setyoko & Aris Wahyudi (2020), gugurnya Dasamuka dalam lakon Banjaran Sinta.', url: 'journal.isi.ac.id', href: 'https://journal.isi.ac.id/index.php/wayang/article/download/4952/2148' },
      { label: 'Wikipedia bahasa Indonesia', detail: '"Rahwana": Aji Pancasona dan kematian dalam Ramayana.', url: 'id.wikipedia.org/wiki/Rahwana', href: 'https://id.wikipedia.org/wiki/Rahwana' },
      { label: 'Metro TV News', detail: '"Pagar Laut Alengka": Anoman membakar Alengka.', url: 'metrotvnews.com', href: 'https://metrotvnews.com/read/NnjCe9xj-pagar-laut-alengka' },
    ],
    featured: false,
  },

  // 9. RESI DRONA — wayang-9.webp
  {
    id: 'resi-drona-gugur',
    slug: 'resi-drona-gugur',
    tokohSlug: 'resi-drona',
    title: 'Lakon Durna Gugur',
    javaneseTitle: 'ꦭꦏꦺꦴꦤ꧀ꦢꦿꦺꦴꦤꦒꦸꦒꦸꦂ',
    category: 'mahabharata',
    categoryLabel: 'Mahabharata',
    mainCharacter: 'Resi Durna (Drona)',
    characterRole: 'Guru Pandawa dan Korawa • Senapati Korawa',
    supportingCharacters: ['Prabu Kresna', 'Bima', 'Prabu Yudistira', 'Drestadyumna', 'Prabu Ekalaya'],
    castProfiles: [
      { name: 'Resi Durna', role: 'Senapati Korawa', description: 'Guru yang sangat sakti, sombong, namun cakap.' },
      { name: 'Prabu Kresna', role: 'Penasihat Pandawa', description: 'Menyusun siasat gajah Aswatama.' },
      { name: 'Prabu Yudistira', role: 'Sulung Pandawa', description: 'Menjawab "Aswatama mati" ketika Durna bertanya.' },
      { name: 'Drestadyumna', role: 'Senapati Pandawa', description: 'Putra Prabu Drupada yang menebas Durna.' },
    ],
    readingTime: '5 Menit Baca',
    tagline: 'Guru Sakti yang Runtuh oleh Kabar Kematian Putranya',
    synopsis:
      'Resi Durna memimpin Korawa sebagai senapati hingga Pandawa kewalahan. Atas siasat Kresna, Bima membunuh gajah bernama Aswatama, dan kabar kematian "Aswatama" membuat Durna kehilangan semangat. Saat bersemadi, ia ditebas Drestadyumna.',
    coverImage: '/images/resi-drona-babak-1-full.webp',
    sulukOpening: '',
    culturalSignificance:
      'Dalam Mahabharata, Durna gugur karena siasat Pandawa. Pedalangan Jawa menambahkan bahwa kematiannya adalah balasan Prabu Ekalaya yang arwahnya merasuki Drestadyumna. Di Jawa, Durna digambarkan sombong dan keras, tetapi sangat cakap.',
    acts: [
      {
        actNumber: 1,
        actTitle: 'Adegan I: Pathet Nem — Senapati Agung Korawa',
        sceneSetting: 'Medan Baratayuda • Hari ke-11 hingga ke-15',
        content: `Sejak hari ke-11 Baratayuda, Resi Durna memimpin pasukan Korawa sebagai senapati. Guru para Pandawa dan Korawa itu begitu sakti hingga barisan Pandawa kewalahan menghadapinya.

Prabu Kresna pun menyusun siasat: Durna harus kehilangan semangat bertempurnya.`,
      },
      {
        actNumber: 2,
        actTitle: 'Adegan II: Pathet Sanga — Gajah Bernama Aswatama',
        sceneSetting: 'Medan Baratayuda • Hari ke-15',
        content: `Atas perintah Kresna, Bima membunuh seekor gajah bernama Aswatama, nama yang sama dengan putra Durna, lalu berteriak bahwa Aswatama telah mati. Durna yang terguncang bertanya kepada Yudistira.

Yudistira menjawab, "Aswatama mati," lalu menambahkan "naro va, kunjaro va": entah manusia, entah gajah.`,
      },
      {
        actNumber: 3,
        actTitle: 'Adegan III: Pathet Manyura — Gugurnya Sang Guru',
        sceneSetting: 'Medan Baratayuda',
        content: `Mengira putranya telah tewas, Durna kehilangan semangat bertempur dan memilih bersemadi. Dalam keadaan itu, Drestadyumna, putra Prabu Drupada dan senapati Pandawa, menebasnya dengan pedang.

Menurut pedalangan Jawa, kematian Durna adalah pembalasan Prabu Ekalaya, raja Paranggelung, yang arwahnya merasuki tubuh Drestadyumna.`,
      },
    ],
    pituturLuhur: {
      javaneseQuote: 'Ngundhuh wohing pakarti.',
      translation: 'Setiap orang akan menuai buah dari perbuatannya sendiri.',
      moralLesson: 'Kepandaian setinggi apa pun tidak menghapus akibat dari perbuatan di masa lalu.',
    },
    versionNote:
      'Alur mengikuti ringkasan Wikipedia tentang Drona, yang memuat versi Mahabharata dan versi pedalangan Jawa. Nama gajah dalam kisah ini adalah Aswatama. Kalimat narasi dalam buku ini adalah penceritaan ulang Wayang Jawi berdasarkan sumber tersebut, bukan transkrip pementasan.',
    references: [
      { label: 'Wikipedia bahasa Indonesia', detail: '"Drona": kematian Durna dan versi pedalangan Jawa.', url: 'id.wikipedia.org/wiki/Drona', href: 'https://id.wikipedia.org/wiki/Durna' },
    ],
    featured: false,
  },
];

/**
 * Helper untuk mengambil cerita berdasarkan slug atau id
 */
export function getStoryBySlug(slug: string): WayangStoryItem | undefined {
  if (!slug) return undefined;
  const s = slug.toLowerCase();
  return WAYANG_STORIES.find(
    (item) =>
      item.slug.toLowerCase() === s ||
      item.id.toLowerCase() === s ||
      item.tokohSlug.toLowerCase() === s ||
      item.mainCharacter.toLowerCase().includes(s)
  );
}
