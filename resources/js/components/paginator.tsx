import { ChevronLeft, ChevronRight } from 'lucide-react';

interface Props {
    currentPage: number;
    lastPage: number;
    onNavigate: (page: number) => void;
}

/**
 * Paginasi sebelumnya/berikutnya. Tombol dikunci `shrink-0` dan penunjuk
 * halaman di tengah yang boleh menyusut — di layar 375px ketiganya nyaris
 * tidak muat, dan yang harus tetap utuh adalah tombolnya (target sentuh),
 * bukan tulisan "Halaman 1 dari 5".
 */
export function Paginator({ currentPage, lastPage, onNavigate }: Props) {
    if (lastPage <= 1) {
        return null;
    }

    return (
        <nav className="flex items-center justify-between gap-3">
            <button
                type="button"
                className="el-btn el-btn-out shrink-0"
                disabled={currentPage <= 1}
                onClick={() => onNavigate(currentPage - 1)}
            >
                <ChevronLeft className="size-4" aria-hidden />
                Sebelumnya
            </button>
            <span className="truncate font-mono text-xs text-dim tabular-nums">
                {currentPage} / {lastPage}
            </span>
            <button
                type="button"
                className="el-btn el-btn-out shrink-0"
                disabled={currentPage >= lastPage}
                onClick={() => onNavigate(currentPage + 1)}
            >
                Berikutnya
                <ChevronRight className="size-4" aria-hidden />
            </button>
        </nav>
    );
}
