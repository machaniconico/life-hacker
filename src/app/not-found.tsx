import Link from 'next/link';
import { buttonPrimary, container } from '@/components/ui';

export default function NotFound() {
  return (
    <div className={`${container} py-20 text-center`}>
      <h1 className="font-serif text-3xl font-bold">ページが見つかりません</h1>
      <Link href="/hacks/" className={`${buttonPrimary} mt-6`}>
        辞典一覧へ
      </Link>
    </div>
  );
}
