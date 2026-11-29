import type { Metadata } from 'next';
import SemarMagazine from '@/components/story/SemarMagazine';

export const metadata: Metadata = {
  title: 'Majalah Kisah: Semar Mbangun Kayangan | Wayang Jawi',
  description:
    'Baca Lakon Semar Mbangun Kayangan dalam majalah 3D interaktif: balik halaman, ilustrasi hidup, dan pitutur luhur Kyai Semar.',
};

export default function SemarMbangunKayanganPage() {
  return <SemarMagazine />;
}
