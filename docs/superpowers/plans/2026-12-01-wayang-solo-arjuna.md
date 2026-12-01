# Wayang Solo tahap 1 (Arjuna): rencana

**Goal:** pengaturan rig per tokoh + Arjuna gagrag Solo.
**Spec:** docs/superpowers/specs/2026-12-01-wayang-solo-stage-design.md
**Eksekusi:** langsung di sesi ini, branch `feat/wayang-solo-arjuna`.

## Global Constraints
- Field baru opsional; tanpa field, keluaran `Puppet.frame()` identik dengan sebelumnya.
- `PARTS`, `BODY`, `REST` dan aset lama tidak diubah.
- Tidak digabung ke `main` sebelum syarat rilis di spec terpenuhi.

## Review Focus
- Tokoh diganti saat wayang menghadap kanan: arah siku langsung benar.
- Setengah putaran balik badan: siku tidak meloncat ke sisi lain.
- Goyangan cepat: pergelangan terkunci tetap sama dengan lengan bawah.
- Dua Arjuna sekaligus; Arjuna bersama tokoh lama.
- Motion blur: urutan bayangan gerak tetap mengikuti urutan lapisan.

### Task 1: pengaturan rig (`lib/wayang/rig.ts`, `lib/wayang/render.ts`)
- [x] Rekam keluaran frame 5 tokoh (pose, balik arah, kiprah) sebagai acuan.
- [x] Tes gagal: `armsInFront`, `rigidWrist`, `elbowBend`, `bump`, cermin saat balik.
- [x] Implementasi `CharacterConfig.{armsInFront?,rigidWrist?,elbowBend?,bump?}` dan `RenderItemPart.bump?`.
- [x] Tes lulus dan acuan tokoh lama tetap identik.

### Task 2: Arjuna (`public/assets/arjuna/*`, `rig.ts`, `thumb-arjuna.png`)
- [x] Retouch badan, potong 7 bagian, ukur sendi, pasang konstanta `ARJUNA_*`.
- [x] Ukuran PNG sama dengan `size` di rig.

### Task 3: thumbnail (`components/stage/WayangStage.tsx`)
- [x] Urutan gambar `WayangPuppetThumbnail` menghormati `armsInFront`.

### Task 4: verifikasi
- [x] tsc, lint (tanpa masalah baru), build, dan stage asli di browser (desktop + HP, satu + dua wayang).
