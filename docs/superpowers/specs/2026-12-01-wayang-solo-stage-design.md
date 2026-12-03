# Wayang gagrag Solo di stage: rancangan

Status: disetujui; tahap 1 (Arjuna) dikerjakan di `feat/wayang-solo-arjuna`, belum digabung.

## Tujuan

Sanggar budaya menilai tokoh di stage banyak yang salah dan menyarankan gagrag
Solo, supaya lebih pakem dan diterima masyarakat luas. Kelima tokoh stage
(Arjuna, Gatotkaca, Semar, Petruk, Bagong) diganti total, Arjuna lebih dulu.

**Berhasil bila:** sanggar menyetujui rupa dan gerak Arjuna, gestur kamera tetap
jalan, dan tokoh yang belum diganti tidak berubah perilakunya.

**Gagal walau secara teknis jalan bila:** rupanya pakem tetapi geraknya janggal,
ornamennya karangan AI, atau fotonya dipakai tanpa izin.

## Cakupan

- Tahap 1: pengaturan per tokoh di rig dan renderer, plus Arjuna.
- Tahap 2: empat tokoh lain, satu per satu, memakai pengaturan yang sama.
- Di luar cakupan: gapit melengkung, gambar katalog/detail/cerita, perubahan
  koreografi tari dan sistem gestur.

## Pendekatan

1. Ganti gambar + koordinat: cepat, tetapi tangan tertutup kain, siku melintasi
   wajah, pergelangan goyang.
2. **Pengaturan per tokoh (dipilih pengguna).** Perubahan kecil, dan tokoh lama
   tetap memakai nilai bawaan.
3. Nomor 2 + gapit melengkung: paling mirip asli, tetapi perlu titik lengkung
   tiap tokoh. Bisa menyusul bila diminta sanggar.

## Rancangan

Field opsional baru di `CharacterConfig` (`lib/wayang/rig.ts`). Bila kosong,
perilaku sama persis dengan sekarang.

| Field | Arti | Arjuna | Bawaan |
|---|---|---|---|
| `armsInFront` | kedua lengan digambar di depan badan dan gapit | `true` | `false` |
| `rigidWrist` | tangan mengikuti lengan bawah tanpa goyang | `true` | `false` |
| `elbowBend` | arah siku L/R di ruang lokal, tidak berubah saat balik badan | `{L:-1,R:-1}` | rumus sekarang |
| `bump` | kekuatan relief emas | `2.5` | `5.5` |

- `Arm.solve`: bila `elbowBend` ada, pakai nilainya tanpa dikali `flipSign`.
- `Puppet.update`: bila `rigidWrist`, samakan `rotH.x` dengan `rotF.x` setelah
  pegas dihitung, lalu nolkan `rotH.v`.
- `Puppet.frame`: bila `armsInFront`, urutannya badan, gapit, lengan belakang,
  lengan depan, tuding.
- `bump` ikut di `RenderItemPart`, lalu dipakai `render.ts` menggantikan 5.5.
- `WayangPuppetThumbnail` di `WayangStage.tsx` punya urutan gambar sendiri, jadi
  harus ikut menghormati `armsInFront`.

### Aset Arjuna

- Folder baru `public/assets/arjuna/`: 7 PNG dengan pola nama yang sama seperti
  Gatotkaca (kiri dan kanan terpisah). Nama baru juga menghindari cache lama.
- Badan dari hasil prompt A + retouch manual; kedua lengan dari gambar induk.
- Menghadap kiri; tinggi badan sekitar 1400 px. Sendi diukur dari aset final,
  bukan disalin dari percobaan.
- Titik awal pose diam: `L [-150, 690]`, `R [110, 560]`.
- `thumb-arjuna.png` diganti.
- `PARTS`, `BODY`, dan `REST` dipakai sebagai cadangan umum oleh kode. Arjuna
  mendapat konstanta sendiri; aset dan konstanta cadangan tetap dibiarkan.

### Nama

Di daftar stage dan `rig.ts`, "Kyai Bagong (Bawor)" menjadi "Kyai Bagong" saat
Bagong diganti (tahap 2), karena Bawor adalah sebutan Banyumasan.

## Syarat sebelum rilis

1. Izin foto hadisukirno, atau diganti foto wayang milik sanggar.
2. Sanggar memastikan: ini Arjuna gagrag Solo termasuk wajah hitamnya, motif dan
   warna merah pinggang, keping emas di sanggul, tatahan rambut, arah siku.
3. Cek aturan lomba soal penggunaan AI.

Kode boleh dikerjakan dulu dengan aset sementara di branch terpisah, tetapi
jangan digabung ke `main` atau di-deploy sebelum syarat ini terpenuhi.

## Pengujian

- `tsc`, lint, dan build lulus.
- Arjuna: diam, menunjuk, ke atas, tekuk siku, sembah, balik arah, kiprah, pada
  ukuran default. Tidak ada celah sendi, tangan bertolak pinggang terlihat, dan
  pose balik arah merupakan cermin.
- Empat tokoh lain: matriks pose dan urutan gambar sama sebelum dan sesudah.
- Gestur kamera nyata: mode satu dan dua wayang, kedua gaya satu wayang
  (avatar dan klasik), dan layar HP.
- Thumbnail pemilih tokoh.

## Hasil pengujian tahap 1

- Lulus: empat tokoh lain identik dengan sebelumnya; pose cermin; pergelangan
  terkunci; satu/dua wayang; avatar/klasik; kiprah; thumbnail; build.
- Gestur diuji dengan titik tangan buatan, belum dengan kamera dan tangan nyata.
- Di HP tegak, lengan yang direntangkan penuh terpotong tepi layar, dan dua
  wayang saling menutupi karena lengan Arjuna panjang.
- Retouch hanya pada pita dan lengkung bekas gapit di kepala. Garis leher
  dibiarkan karena tampak seperti gambar asli; tanyakan ke sanggar.
- Saat tangan depan diangkat tinggi, lengan atas melintas di dekat dagu.

## Bagong

- Aset di `public/assets/bagong-solo/`; aset lama `public/assets/bagong/` tetap ada.
- Sumber: foto "BAGONG solo B 04" (461x527, berlatar merah) dari blog Album Wayang Indonesia,
  "Bagong -- gaya Surakarta", 22 April 2013, penyusun Mpu Heri Purwa
  (https://tokohwayangpurwa.blogspot.com/2013/04/bagong-gaya-surakarta.html). Blog hanya
  menulis "koleksi pribadi" dan "Copyright © Album Wayang Indonesia"; tidak ada lisensi
  terbuka dan fotografer tidak disebut, jadi perlu izin penyusun. Foto ini diolah Gemini
  menjadi dua gambar 896x1200 berlatar hijau: dengan lengan dan tanpa lengan. Keduanya pas
  satu sama lain, jadi lengan diambil dari selisih kedua gambar. Gambar dicerminkan agar
  menghadap kiri.
- Pengaturan sama dengan Arjuna: lengan di depan, pergelangan terkunci, siku `{L:-1,R:-1}`,
  relief 2.5. Pose diam diambil dari foto (galat siku 0,1 px).
- Kedua lengan berporos pada paku bahu yang sama.
- Pada wayang asli, lengan atas belakang menumpuk di atas lengan bawahnya. Rig selalu
  menggambar lengan bawah di atas, jadi ujung siku lengan bawah belakang disintesis.
- Warna disamakan dengan Arjuna: emas diberi rona tembaga Arjuna (196, 150, 90) dengan
  sorotan dipadatkan, wajah abu kebiruan dijadikan putih gading, lalu dipertajam ringan.
  Detail tetap terbatas oleh foto sumber yang kecil.
- Dihapus dari badan: tanduk gapit yang melengkung dari leher, lewat rambut, ke anting
  (panggung menggambar gapit sendiri), dan kilau lampu kilat di dada.
- Tebakan Gemini, perlu dicek sanggar: medalion dan corak merah di balik tangan depan, serta
  hiasan hijau beruas di punggung. Detail halus seperti tatahan juga rekaan, karena foto
  diperbesar sekitar 2,3 kali.
- Nama di stage menjadi "Kyai Bagong". Glosarium dan halaman tokoh masih menyebut "Bawor"
  (di luar cakupan).

## Petruk

- Aset di `public/assets/petruk-solo/`; aset lama `public/assets/petruk/` tetap ada.
- Sumber: foto Petruk 526x699 berlatar merah (sumber dan izin belum dicatat), diolah Gemini
  menjadi dua gambar 896x1200 berlatar hijau, dengan dan tanpa lengan. Keduanya pas satu
  sama lain, dan lengan diambil dari selisihnya. Gambar sudah menghadap kiri.
- Dua ubahan Gemini dikembalikan ke foto: jenggot hitam panjang ditempel dari foto asli
  (foto disejajarkan, skala 1,63) menggantikan kumis abu rekaan, dan gelung rambut rekaan
  dihapus.
- Pengaturan: lengan di depan, pergelangan terkunci, relief 2.5, skala aset 1.3. Siku
  `{L:1,R:-1}` mereproduksi pose foto (galat 0,3 dan 0,1 px).
- Lengan belakang aslinya bertumpuk dengan lengan atas di atas. Cakram sendi beserta pakunya
  dipindah ke lengan bawah, dan bagian yang tertutup diisi tekstur dari lengan itu sendiri.
- Warna emas disamakan dengan Arjuna. Wajah tidak diputihkan, karena wajah Petruk emas dan
  sampur birunya harus tetap biru.
- Perlu dicek sanggar: celana kotak-kotak hitam putih dan warna wajah emas. Detail halus
  rekaan Gemini, karena foto diperbesar sekitar 1,7 kali.

## Semar

- Aset di `public/assets/semar-solo/`; aset lama `public/assets/semar/` tetap ada.
- Sumber: foto Semar 443x528 berlatar merah (sumber dan izin belum dicatat), diolah Gemini
  menjadi dua gambar 896x1200 berlatar hijau, dengan dan tanpa lengan. Keduanya pas satu sama
  lain, dan lengan diambil dari selisihnya. Gambar sudah menghadap kiri. Kepala dicocokkan
  dengan foto (skala 2,08) dan bentuknya sama.
- Pengaturan: lengan di depan, pergelangan terkunci, relief 2.5, skala aset 1.15. Siku
  `{L:-1,R:-1}` mereproduksi pose foto (galat 0,0 dan 0,1 px). Kedua lengan berporos pada paku
  bahu yang sama.
- Tangan dan lengan atas depan menempel di badan emas (emas di atas emas), jadi tepinya
  ditelusuri manual. Ujung siku lengan atas depan, yang tertutup lengan bawah, diisi tekstur
  lengan itu sendiri.
- Lengan belakang aslinya bertumpuk dengan lengan atas di atas, dan lengan atasnya melebar ke
  arah siku. Cakram sendi beserta pakunya dipindah ke lengan bawah, seperti Petruk.
- Dihapus dari badan: ujung atas gapit (lengkung di rambut dan garis lewat telinga ke leher)
  dan ikatan merah berumbai di leher. Garis dagu di bawah ikatan digambar ulang.
- Warna emas disamakan dengan Arjuna. Emas Semar lebih kuning kehijauan dan banyak sorot
  putih, jadi batas rona dilebarkan. Muka abu kebiruan dijadikan putih gading hanya di daerah
  kepala, agar sampur biru di kain tetap biru.
- Perlu dicek sanggar: hiasan berumbai di leher (dianggap tali gapit dan dihapus), kuncung hitam
  (di foto keabu-abuan), serta kain dan sampur di balik kedua tangan dan ujung kanan kain
  (rekaan Gemini). Detail halus juga rekaan, karena foto diperbesar sekitar 2,1 kali.

## Gatotkaca

- Aset di `public/assets/gatotkaca-solo/`; aset lama `public/assets/gatotkaca/` tetap ada.
- Sumber: foto Gatotkaca 1024x1024 berlatar abu dengan tanda air sini.id (perlu izin pemilik).
  Gemini membuat gambar dengan lengan, lalu gambar itu disunting dua kali (hapus lengan, lalu
  hapus tangan) agar tetap pas. Lengan diambil dari selisih kedua gambar. Foto hampir seukuran
  hasil Gemini, jadi detailnya lebih sedikit yang dikarang dibanding tokoh lain.
- Badan diambil dari gambar dengan lengan yang lebih tajam; gambar tanpa lengan hanya dipakai
  untuk daerah bekas lengan, tangan, dan garis gapit di leher.
- Bahu belakang (pundak) menonjol mendatar dan menjadi bagian badan; lengan atas belakang
  berporos di paku ujungnya. Pundak itu aslinya menumpuk di atas lengan atas, jadi paku bahu
  dipindah ke lengan atas. Bahu depan berporos di paku ujung atas lengan atas depan.
- Pengaturan: lengan di depan, pergelangan terkunci, relief 2.5, skala aset 1.4. Siku
  `{L:-1,R:-1}` mereproduksi pose foto (galat 0,0 px). Lengan atas belakang menumpuk di atas
  lengan bawahnya, jadi cakram siku dan pakunya dipindah ke lengan bawah seperti Semar.
- Tangan dan gelang ditelusuri manual karena menempel di celana dan kain. Kelat bahu ikut
  lengan atas.
- Lengan bawah diteruskan sampai ke dalam gelang. Di gambar asli bagian itu tertutup badan,
  sehingga saat lengan bergerak tangan tampak terlepas. Lengan dibangun sebagai batang bertepi
  rapi: piksel asli yang terlihat dipakai apa adanya, bagian yang tertutup diisi dari emas
  lengan itu sendiri.
- Bahu depan (lempeng dari leher ke paku bahu) ikut terhapus Gemini dan dibuat ulang di badan,
  agar lengan depan tidak tampak melayang.
- Rambut ikal dibuat Gemini kehijauan dan bentrok dengan latar hijau. Latar dipisah berdasarkan
  jarak warna, lalu rambut diwarnai ulang menjadi hitam kebiruan seperti foto.
- Perlu dicek sanggar: hiasan kaki depan dan kain pinggang di balik kedua tangan (rekaan
  Gemini), warna rambut, dan bahu belakang sebagai bagian badan.

## Diserahkan ke pelaksana

Nilai halus `bump` dan `rest`, alat pemotongan, dan cara membuat tes matriks.
