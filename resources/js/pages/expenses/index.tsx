import { Head, router } from '@inertiajs/react';
import {
    ArrowDown,
    ArrowUp,
    ArrowUpDown,
    Check,
    ChevronDown,
    Receipt,
    Search,
    Wallet,
    X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ProjectHeader } from '@/components/el/project-header';
import type { HeaderProject } from '@/components/el/project-header';
import { EmptyState, ErpAlert } from '@/components/el/states';
import { MediaLightbox } from '@/components/media-lightbox';
import type { LightboxItem } from '@/components/media-lightbox';
import {
    cn,
    formatDateShort,
    formatRupiah,
    formatRupiahShort,
} from '@/lib/utils';

interface ExpenseRow {
    id: number;
    expense_date: string;
    category_label: string;
    is_inflow: boolean;
    description: string | null;
    vendor_name: string | null;
    quantity: number | null;
    unit: string | null;
    unit_price: number | null;
    amount: number;
    absolute_amount: number;
    running_balance: number;
}

interface DailyRow {
    date: string;
    total_inflow: number;
    total_outflow: number;
    ending_balance: number;
}

interface ProofPhoto {
    id: number;
    file_name: string;
    mime_type: string | null;
    caption: string | null;
    expense_date: string;
}

interface Props {
    project: HeaderProject & { job_number: string | null };
    expenses: {
        data: ExpenseRow[];
        summary: {
            total_inflow: number;
            total_outflow: number;
            balance: number;
            categories: { category: string; type: string; total: number }[];
        };
        daily: DailyRow[];
        date_from: string;
        date_to: string;
        proof_photos: ProofPhoto[];
    } | null;
    filters: { date_from: string | null; date_to: string | null };
}

const CAT_COLORS = [
    '#FFD23F',
    '#7DD3FC',
    '#C4B5FD',
    '#4ADE80',
    '#FB923C',
    '#F4F4F2',
    '#F87171',
    '#9BA1AA',
];

type SortKey = 'expense_date' | 'category_label' | 'absolute_amount';

const MON = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'Mei',
    'Jun',
    'Jul',
    'Agu',
    'Sep',
    'Okt',
    'Nov',
    'Des',
];

function dayLabel(iso: string): string {
    const d = new Date(`${iso}T00:00:00`);

    return `${d.getDate()} ${MON[d.getMonth()]}`;
}

function qty(n: number | null): string {
    return n === null
        ? '—'
        : new Intl.NumberFormat('id-ID', { maximumFractionDigits: 2 }).format(
              n,
          );
}

export default function ExpensesIndex({ project, expenses, filters }: Props) {
    const rows = useMemo(() => expenses?.data ?? [], [expenses]);
    const proofs = expenses?.proof_photos ?? [];
    // Beberapa kategori sekaligus; kosong = semua kategori.
    const [cats, setCats] = useState<string[]>([]);
    const [flow, setFlow] = useState<'all' | 'out' | 'in'>('all');
    const [search, setSearch] = useState('');
    const toggleCat = (c: string) =>
        setCats((list) =>
            list.includes(c) ? list.filter((x) => x !== c) : [...list, c],
        );
    const [sort, setSort] = useState<{ key: SortKey; dir: 'asc' | 'desc' }>({
        key: 'expense_date',
        dir: 'desc',
    });
    const [chart, setChart] = useState<'saldo' | 'bars'>('saldo');
    const [lightbox, setLightbox] = useState<number | null>(null);
    const [dateFrom, setDateFrom] = useState(
        filters.date_from ?? expenses?.date_from ?? '',
    );
    const [dateTo, setDateTo] = useState(
        filters.date_to ?? expenses?.date_to ?? '',
    );

    const outCats = useMemo(() => {
        const list = (expenses?.summary.categories ?? [])
            .filter((c) => c.type === 'out')
            .sort((a, b) => b.total - a.total);
        const total = list.reduce((s, c) => s + c.total, 0) || 1;

        return list.map((c, i) => ({
            ...c,
            pct: Math.round((c.total / total) * 100),
            color: CAT_COLORS[i % CAT_COLORS.length],
        }));
    }, [expenses]);
    const colorOf = (cat: string) =>
        outCats.find((c) => c.category === cat)?.color ?? '#5A606B';
    // Pilihan kategori + jumlah transaksi (mengikuti jenis Masuk/Keluar yang dipilih).
    const categoryOptions = useMemo(() => {
        const count = new Map<string, number>();
        rows.filter(
            (r) =>
                flow === 'all' || (flow === 'in' ? r.is_inflow : !r.is_inflow),
        ).forEach((r) =>
            count.set(r.category_label, (count.get(r.category_label) ?? 0) + 1),
        );

        return [...count.entries()]
            .map(([name, n]) => ({ name, n }))
            .sort((a, b) => a.name.localeCompare(b.name, 'id-ID'));
    }, [rows, flow]);

    const filtered = useMemo(() => {
        // Tiap kata harus cocok (urutan bebas): uraian, kategori, toko, satuan, tanggal, nominal.
        const words = search.trim().toLowerCase().split(/\s+/).filter(Boolean);
        const list = rows
            .filter((r) => cats.length === 0 || cats.includes(r.category_label))
            .filter(
                (r) =>
                    flow === 'all' ||
                    (flow === 'in' ? r.is_inflow : !r.is_inflow),
            )
            .filter((r) => {
                if (words.length === 0) {
                    return true;
                }

                const hay = [
                    r.description,
                    r.category_label,
                    r.vendor_name,
                    r.unit,
                    formatDateShort(r.expense_date),
                    dayLabel(r.expense_date),
                    String(Math.round(r.absolute_amount)),
                    formatRupiah(r.absolute_amount),
                ]
                    .filter(Boolean)
                    .join(' ')
                    .toLowerCase();

                return words.every((w) => hay.includes(w));
            });
        const sign = sort.dir === 'asc' ? 1 : -1;

        return [...list].sort((a, b) => {
            const va = a[sort.key];
            const vb = b[sort.key];

            if (typeof va === 'number' && typeof vb === 'number') {
                return (va - vb) * sign || (a.id - b.id) * sign;
            }

            return (
                String(va).localeCompare(String(vb), 'id-ID') * sign ||
                (a.id - b.id) * sign
            );
        });
    }, [rows, cats, flow, search, sort]);

    const filteredOut = filtered
        .filter((r) => !r.is_inflow)
        .reduce((s, r) => s + r.absolute_amount, 0);
    const outCount = filtered.filter((r) => !r.is_inflow).length;
    const filteredIn = filtered
        .filter((r) => r.is_inflow)
        .reduce((s, r) => s + r.absolute_amount, 0);

    const proofIndexByDate = new Map<string, number>();
    proofs.forEach((p, i) => {
        if (!proofIndexByDate.has(p.expense_date)) {
            proofIndexByDate.set(p.expense_date, i);
        }
    });
    const lightboxItems: LightboxItem[] = proofs.map((p) => ({
        id: p.id,
        caption: p.caption,
        fileName: p.file_name,
        isVideo: !!p.mime_type?.startsWith('video/'),
    }));

    const applyDates = (from: string, to: string) =>
        router.get(
            `/projects/${project.id}/belanja`,
            {
                ...(from ? { date_from: from } : {}),
                ...(to ? { date_to: to } : {}),
            },
            { preserveScroll: true },
        );

    const hasFilter =
        cats.length > 0 ||
        flow !== 'all' ||
        !!search ||
        !!filters.date_from ||
        !!filters.date_to;
    const reset = () => {
        setCats([]);
        setFlow('all');
        setSearch('');

        if (filters.date_from || filters.date_to) {
            setDateFrom('');
            setDateTo('');
            router.get(
                `/projects/${project.id}/belanja`,
                {},
                { preserveScroll: true },
            );
        }
    };

    const toggleSort = (key: SortKey) =>
        setSort((s) =>
            s.key === key
                ? { key, dir: s.dir === 'desc' ? 'asc' : 'desc' }
                : { key, dir: 'desc' },
        );
    const sortIcon = (k: SortKey) =>
        sort.key !== k ? (
            <ArrowUpDown className="size-3" aria-hidden />
        ) : sort.dir === 'desc' ? (
            <ArrowDown className="size-3" aria-hidden />
        ) : (
            <ArrowUp className="size-3" aria-hidden />
        );

    return (
        <>
            <Head title={`Belanja — ${project.name}`} />
            <ProjectHeader project={project} active="belanja" />

            {expenses === null && <ErpAlert />}

            {expenses !== null && (
                <>
                    <section className="grid grid-cols-[repeat(auto-fit,minmax(min(250px,100%),1fr))] gap-3.5">
                        <div className="flex min-h-[180px] flex-col justify-between gap-[18px] rounded-3xl bg-brand p-6 text-bg">
                            <span className="flex items-center justify-between text-sm font-semibold">
                                Saldo dompet proyek
                                <Wallet className="size-[22px]" aria-hidden />
                            </span>
                            <div className="flex flex-col gap-1.5">
                                <span className="font-display text-[clamp(34px,3.4vw,46px)] leading-[0.95] font-extrabold tracking-[-0.04em]">
                                    {formatRupiahShort(
                                        expenses.summary.balance,
                                    )}
                                </span>
                                <span className="font-mono text-xs">
                                    {formatRupiah(expenses.summary.balance)} ·
                                    per {formatDateShort(expenses.date_to)}
                                </span>
                            </div>
                        </div>
                        <div className="flex min-h-[180px] flex-col justify-between gap-[18px] rounded-3xl border border-line bg-surface p-6">
                            <span className="text-sm text-dim">
                                Total belanja tersaring
                            </span>
                            <div className="flex flex-col gap-1.5">
                                <span className="font-mono text-[clamp(24px,2.4vw,32px)] font-bold">
                                    {formatRupiah(filteredOut)}
                                </span>
                                <span className="text-[13px] text-dim">
                                    {outCount} transaksi keluar
                                </span>
                            </div>
                        </div>
                        <div className="flex min-h-[180px] flex-col gap-1.5 rounded-3xl border border-line bg-surface px-6 py-5">
                            <span className="pb-1 text-sm text-dim">
                                Per kategori · klik untuk menyaring
                            </span>
                            {outCats.length === 0 && (
                                <span className="text-sm text-faint">
                                    Belum ada belanja.
                                </span>
                            )}
                            {outCats.slice(0, 5).map((c) => {
                                const on = cats.includes(c.category);

                                return (
                                    <button
                                        key={c.category}
                                        type="button"
                                        aria-pressed={on}
                                        onClick={() => toggleCat(c.category)}
                                        className="group flex min-h-9 w-full items-center gap-2.5 py-1.5 text-left text-[13px]"
                                    >
                                        <span
                                            className={cn(
                                                'w-[92px] flex-none truncate group-hover:text-brand',
                                                on
                                                    ? 'font-bold text-brand'
                                                    : 'font-medium',
                                            )}
                                        >
                                            {c.category}
                                        </span>
                                        <span className="h-2 flex-1 overflow-hidden rounded bg-line">
                                            <span
                                                className="block h-full rounded"
                                                style={{
                                                    width: `${c.pct}%`,
                                                    background: c.color,
                                                }}
                                            />
                                        </span>
                                        <span className="w-[38px] text-right font-mono text-xs text-ink-2">
                                            {c.pct}%
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    </section>

                    <section
                        aria-label="Saringan"
                        className="grid grid-cols-1 items-end gap-3 rounded-[20px] border border-line bg-surface p-[18px] sm:grid-cols-2 lg:grid-cols-[10.5rem_10.5rem_minmax(12rem,1fr)_auto]"
                    >
                        <label className="flex flex-col gap-1.5 text-xs font-semibold text-dim">
                            Dari tanggal
                            <input
                                className="el-field !min-h-[46px] !rounded-xl !py-2.5 !text-sm"
                                type="date"
                                value={dateFrom}
                                max={dateTo || undefined}
                                onChange={(e) => {
                                    setDateFrom(e.target.value);
                                    applyDates(e.target.value, dateTo);
                                }}
                            />
                        </label>
                        <label className="flex flex-col gap-1.5 text-xs font-semibold text-dim">
                            Sampai tanggal
                            <input
                                className="el-field !min-h-[46px] !rounded-xl !py-2.5 !text-sm"
                                type="date"
                                value={dateTo}
                                min={dateFrom || undefined}
                                onChange={(e) => {
                                    setDateTo(e.target.value);
                                    applyDates(dateFrom, e.target.value);
                                }}
                            />
                        </label>
                        <div className="flex flex-col gap-1.5 text-xs font-semibold text-dim">
                            Kategori
                            <CategoryMultiSelect
                                options={categoryOptions}
                                selected={cats}
                                onToggle={toggleCat}
                                onChange={setCats}
                                colorOf={colorOf}
                            />
                        </div>
                        <div className="flex flex-col gap-1.5 text-xs font-semibold text-dim">
                            Jenis
                            <div
                                role="group"
                                aria-label="Jenis transaksi"
                                className="flex min-h-[46px] gap-1 rounded-xl border border-line bg-bg p-1"
                            >
                                {(
                                    [
                                        ['all', 'Semua'],
                                        ['out', 'Keluar'],
                                        ['in', 'Masuk'],
                                    ] as const
                                ).map(([k, label]) => (
                                    <button
                                        key={k}
                                        type="button"
                                        aria-pressed={flow === k}
                                        onClick={() => setFlow(k)}
                                        className={cn(
                                            'flex-1 rounded-[9px] px-3 text-[13px] font-semibold whitespace-nowrap transition-all',
                                            flow === k
                                                ? 'bg-brand text-bg'
                                                : 'text-dim hover:text-white',
                                        )}
                                    >
                                        {label}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <label className="flex flex-col gap-1.5 text-xs font-semibold text-dim sm:col-span-2 lg:col-span-3">
                            Cari
                            <span className="relative">
                                <Search
                                    className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-faint"
                                    aria-hidden
                                />
                                <input
                                    className="el-field !min-h-[46px] w-full !rounded-xl !py-2.5 !pr-10 !pl-10 !text-sm"
                                    type="text"
                                    inputMode="search"
                                    placeholder="Uraian, toko, kategori, tanggal, atau nominal"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                />
                                {search && (
                                    <button
                                        type="button"
                                        onClick={() => setSearch('')}
                                        aria-label="Hapus pencarian"
                                        className="absolute top-1/2 right-2 flex size-8 -translate-y-1/2 items-center justify-center rounded-lg text-dim hover:text-brand"
                                    >
                                        <X className="size-4" aria-hidden />
                                    </button>
                                )}
                            </span>
                        </label>
                        <button
                            type="button"
                            onClick={reset}
                            disabled={!hasFilter}
                            className="min-h-[46px] rounded-xl border-[1.5px] border-line-strong px-4 text-sm font-semibold whitespace-nowrap text-ink-2 transition-colors hover:border-brand hover:text-brand disabled:opacity-40 disabled:hover:border-line-strong disabled:hover:text-ink-2"
                        >
                            Hapus saringan
                        </button>
                        {cats.length > 0 && (
                            <div className="col-span-full flex flex-wrap items-center gap-2">
                                <span className="text-xs font-semibold text-dim">
                                    Kategori dipilih:
                                </span>
                                {cats.map((c) => (
                                    <button
                                        key={c}
                                        type="button"
                                        onClick={() => toggleCat(c)}
                                        aria-label={`Lepas kategori ${c}`}
                                        className="inline-flex min-h-8 items-center gap-1.5 rounded-full border border-brand/60 bg-brand/10 py-1 pr-2 pl-3 text-xs font-semibold text-brand hover:bg-brand/20"
                                    >
                                        {c}
                                        <X className="size-3.5" aria-hidden />
                                    </button>
                                ))}
                            </div>
                        )}
                    </section>

                    {expenses.daily.length > 0 && (
                        <section className="flex flex-col gap-4 rounded-3xl border border-line bg-surface px-6 pt-[22px] pb-[18px]">
                            <div className="flex flex-wrap items-center justify-between gap-2.5">
                                <div className="flex flex-col gap-0.5">
                                    <h2 className="font-display text-[22px] font-bold tracking-[-0.02em]">
                                        {chart === 'saldo'
                                            ? 'Sisa saldo dompet'
                                            : 'Belanja harian'}
                                    </h2>
                                    <span className="font-mono text-xs text-dim">
                                        {formatDateShort(expenses.date_from)} –{' '}
                                        {formatDateShort(expenses.date_to)}
                                    </span>
                                </div>
                                <div
                                    role="group"
                                    aria-label="Jenis grafik"
                                    className="flex gap-1 rounded-[13px] border border-line bg-bg p-1"
                                >
                                    {(['saldo', 'bars'] as const).map((k) => (
                                        <button
                                            key={k}
                                            type="button"
                                            aria-pressed={chart === k}
                                            onClick={() => setChart(k)}
                                            className={cn(
                                                'min-h-10 rounded-[10px] px-3.5 text-[13px] font-semibold transition-all',
                                                chart === k
                                                    ? 'bg-brand text-bg'
                                                    : 'text-dim hover:text-white',
                                            )}
                                        >
                                            {k === 'saldo'
                                                ? 'Sisa saldo'
                                                : 'Belanja harian'}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            {chart === 'saldo' ? (
                                <SaldoChart days={expenses.daily} />
                            ) : (
                                <BarsChart days={expenses.daily} />
                            )}
                        </section>
                    )}

                    <section className="flex flex-col gap-3">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <h2 className="font-display text-[22px] font-bold tracking-[-0.02em]">
                                Rincian belanja
                            </h2>
                            <span className="font-mono text-xs text-dim">
                                {filtered.length} dari {rows.length} transaksi
                                {hasFilter && (
                                    <>
                                        {' '}
                                        · keluar {formatRupiah(filteredOut)}
                                        {filteredIn > 0 &&
                                            ` · masuk ${formatRupiah(filteredIn)}`}
                                    </>
                                )}
                            </span>
                        </div>
                        {filtered.length === 0 ? (
                            rows.length === 0 ? (
                                <EmptyState
                                    icon={Receipt}
                                    title="Belum ada transaksi"
                                >
                                    Belanja proyek yang dicatat PM akan muncul
                                    di sini.
                                </EmptyState>
                            ) : (
                                <div className="rounded-[18px] border-[1.5px] border-dashed border-line-strong p-7 text-center text-dim">
                                    Tidak ada belanja yang cocok dengan
                                    saringan.
                                </div>
                            )
                        ) : (
                            <div className="overflow-x-auto rounded-[20px] border border-line">
                                <table className="el-table min-w-[1000px]">
                                    <thead>
                                        <tr>
                                            <th scope="col" className="w-[10%]">
                                                <SortButton
                                                    onClick={() =>
                                                        toggleSort(
                                                            'expense_date',
                                                        )
                                                    }
                                                    label="TANGGAL"
                                                    icon={sortIcon(
                                                        'expense_date',
                                                    )}
                                                />
                                            </th>
                                            <th scope="col" className="w-[12%]">
                                                <SortButton
                                                    onClick={() =>
                                                        toggleSort(
                                                            'category_label',
                                                        )
                                                    }
                                                    label="KATEGORI"
                                                    icon={sortIcon(
                                                        'category_label',
                                                    )}
                                                />
                                            </th>
                                            <th scope="col" className="w-[21%]">
                                                URAIAN
                                            </th>
                                            <th
                                                scope="col"
                                                className="w-[6%] !text-right"
                                            >
                                                QTY
                                            </th>
                                            <th scope="col" className="w-[8%]">
                                                SATUAN
                                            </th>
                                            <th
                                                scope="col"
                                                className="w-[12%] !text-right"
                                            >
                                                HARGA SATUAN
                                            </th>
                                            <th
                                                scope="col"
                                                className="w-[12%] !text-right"
                                            >
                                                <SortButton
                                                    onClick={() =>
                                                        toggleSort(
                                                            'absolute_amount',
                                                        )
                                                    }
                                                    label="JUMLAH"
                                                    icon={sortIcon(
                                                        'absolute_amount',
                                                    )}
                                                />
                                            </th>
                                            <th
                                                scope="col"
                                                className="w-[12%] !text-right"
                                            >
                                                SISA SALDO
                                            </th>
                                            <th scope="col" className="w-[7%]">
                                                BUKTI
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filtered.map((r) => {
                                            const proofIndex =
                                                proofIndexByDate.get(
                                                    r.expense_date,
                                                );

                                            return (
                                                <tr key={r.id}>
                                                    <td className="font-mono text-[13px] whitespace-nowrap">
                                                        {formatDateShort(
                                                            r.expense_date,
                                                        )}
                                                    </td>
                                                    <td>
                                                        <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold">
                                                            <span
                                                                className="size-2 rounded-[2px]"
                                                                style={{
                                                                    background:
                                                                        r.is_inflow
                                                                            ? '#4ADE80'
                                                                            : colorOf(
                                                                                  r.category_label,
                                                                              ),
                                                                }}
                                                            />
                                                            {r.category_label}
                                                        </span>
                                                    </td>
                                                    <td className="font-medium">
                                                        {r.description || '—'}
                                                        {r.vendor_name && (
                                                            <span className="block text-xs text-dim">
                                                                {r.vendor_name}
                                                            </span>
                                                        )}
                                                    </td>
                                                    <td className="text-right font-mono">
                                                        {qty(r.quantity)}
                                                    </td>
                                                    <td className="text-dim">
                                                        {r.unit || '—'}
                                                    </td>
                                                    <td className="text-right font-mono whitespace-nowrap text-ink-2">
                                                        {r.unit_price === null
                                                            ? '—'
                                                            : formatRupiah(
                                                                  r.unit_price,
                                                              )}
                                                    </td>
                                                    <td
                                                        className={cn(
                                                            'text-right font-mono font-bold whitespace-nowrap',
                                                            r.is_inflow &&
                                                                'text-success',
                                                        )}
                                                    >
                                                        {r.is_inflow ? '+' : ''}
                                                        {formatRupiah(
                                                            r.absolute_amount,
                                                        )}
                                                    </td>
                                                    <td className="text-right font-mono whitespace-nowrap text-dim">
                                                        {formatRupiah(
                                                            r.running_balance,
                                                        )}
                                                    </td>
                                                    <td>
                                                        {proofIndex !==
                                                        undefined ? (
                                                            <button
                                                                type="button"
                                                                className="el-mini"
                                                                onClick={() =>
                                                                    setLightbox(
                                                                        proofIndex,
                                                                    )
                                                                }
                                                                aria-label={`Lihat bukti belanja ${formatDateShort(r.expense_date)}`}
                                                            >
                                                                Lihat ↗
                                                            </button>
                                                        ) : (
                                                            <span className="text-faint">
                                                                —
                                                            </span>
                                                        )}
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </section>
                </>
            )}

            <MediaLightbox
                items={lightboxItems}
                index={lightbox}
                onClose={() => setLightbox(null)}
                onNavigate={setLightbox}
                fileUrl={(id) => `/files/expense-proof/${id}`}
                downloadUrl={(id) => `/files/expense-proof/${id}?download=1`}
            />
        </>
    );
}

/**
 * Pilih beberapa kategori lewat satu dropdown: kotak cari + daftar centang.
 * Daftar panjang tetap rapi (gulir di dalam dropdown), bukan deretan tombol.
 */
function CategoryMultiSelect({
    options,
    selected,
    onToggle,
    onChange,
    colorOf,
}: {
    options: { name: string; n: number }[];
    selected: string[];
    onToggle: (name: string) => void;
    onChange: (names: string[]) => void;
    colorOf: (name: string) => string;
}) {
    const [open, setOpen] = useState(false);
    const [q, setQ] = useState('');
    const box = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!open) {
            return;
        }

        const onDown = (e: MouseEvent) => {
            if (box.current && !box.current.contains(e.target as Node)) {
                setOpen(false);
            }
        };
        const onKey = (e: KeyboardEvent) =>
            e.key === 'Escape' && setOpen(false);
        document.addEventListener('mousedown', onDown);
        document.addEventListener('keydown', onKey);

        return () => {
            document.removeEventListener('mousedown', onDown);
            document.removeEventListener('keydown', onKey);
        };
    }, [open]);

    const shown = options.filter((o) =>
        o.name.toLowerCase().includes(q.trim().toLowerCase()),
    );
    const label =
        selected.length === 0
            ? 'Semua kategori'
            : selected.length === 1
              ? selected[0]
              : `${selected.length} kategori dipilih`;

    return (
        <div ref={box} className="relative">
            <button
                type="button"
                aria-haspopup="listbox"
                aria-expanded={open}
                onClick={() => setOpen((v) => !v)}
                className={cn(
                    'el-field flex !min-h-[46px] w-full items-center justify-between gap-2 !rounded-xl !py-2.5 text-left !text-sm',
                    selected.length > 0 && '!border-brand',
                )}
            >
                <span className="truncate">{label}</span>
                <ChevronDown
                    className={cn(
                        'size-4 flex-none text-dim transition-transform',
                        open && 'rotate-180',
                    )}
                    aria-hidden
                />
            </button>
            {open && (
                <div className="absolute top-[calc(100%+6px)] left-0 z-30 flex w-[min(20rem,calc(100vw-3rem))] flex-col rounded-2xl border border-line-strong bg-surface p-2 shadow-2xl">
                    <span className="relative">
                        <Search
                            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-faint"
                            aria-hidden
                        />
                        <input
                            autoFocus
                            className="el-field !min-h-10 w-full !rounded-lg !py-2 !pl-9 !text-sm"
                            placeholder="Cari kategori"
                            value={q}
                            onChange={(e) => setQ(e.target.value)}
                        />
                    </span>
                    <div
                        role="listbox"
                        aria-multiselectable
                        className="mt-2 max-h-64 overflow-y-auto"
                    >
                        {shown.length === 0 && (
                            <p className="px-3 py-4 text-center text-sm text-faint">
                                Kategori tidak ditemukan.
                            </p>
                        )}
                        {shown.map((o) => {
                            const on = selected.includes(o.name);

                            return (
                                <button
                                    key={o.name}
                                    type="button"
                                    role="option"
                                    aria-selected={on}
                                    onClick={() => onToggle(o.name)}
                                    className="flex min-h-10 w-full items-center gap-2.5 rounded-lg px-2.5 text-left text-sm font-medium text-ink-2 hover:bg-bg"
                                >
                                    <span
                                        className={cn(
                                            'flex size-[18px] flex-none items-center justify-center rounded-[5px] border-[1.5px]',
                                            on
                                                ? 'border-brand bg-brand text-bg'
                                                : 'border-line-strong',
                                        )}
                                    >
                                        {on && (
                                            <Check
                                                className="size-3"
                                                strokeWidth={3}
                                                aria-hidden
                                            />
                                        )}
                                    </span>
                                    <span
                                        className="size-2 flex-none rounded-[2px]"
                                        style={{ background: colorOf(o.name) }}
                                    />
                                    <span className="min-w-0 flex-1 truncate">
                                        {o.name}
                                    </span>
                                    <span className="font-mono text-xs text-dim">
                                        {o.n}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                    <div className="mt-2 flex items-center justify-between gap-2 border-t border-line pt-2">
                        <button
                            type="button"
                            onClick={() => onChange([])}
                            disabled={selected.length === 0}
                            className="min-h-9 rounded-lg px-3 text-[13px] font-semibold text-dim hover:text-brand disabled:opacity-40"
                        >
                            Hapus pilihan
                        </button>
                        <button
                            type="button"
                            onClick={() => setOpen(false)}
                            className="min-h-9 rounded-lg bg-brand px-4 text-[13px] font-semibold text-bg"
                        >
                            Selesai
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

function SortButton({
    onClick,
    label,
    icon,
}: {
    onClick: () => void;
    label: string;
    icon: React.ReactNode;
}) {
    return (
        <button
            type="button"
            onClick={onClick}
            className="inline-flex min-h-8 items-center gap-1.5 font-mono text-xs font-semibold tracking-[0.04em] text-dim hover:text-brand"
        >
            {label} {icon}
        </button>
    );
}

/** Label sumbu x: paling banyak ~10 label supaya tidak bertumpuk. */
function AxisLabels({ days }: { days: DailyRow[] }) {
    const step = Math.max(1, Math.ceil(days.length / 10));

    return (
        <div className="flex border-t border-line pt-2.5">
            {days.map((d, i) => (
                <span
                    key={d.date}
                    className="min-w-0 flex-1 text-center font-mono text-[11px] text-dim sm:text-xs"
                >
                    {i % step === 0 ? dayLabel(d.date) : ''}
                </span>
            ))}
        </div>
    );
}

function SaldoChart({ days }: { days: DailyRow[] }) {
    const values = days.map((d) => d.ending_balance);
    const max = Math.max(...values, 0);
    const min = Math.min(...values, 0);
    const range = max - min || 1;
    const n = days.length;
    const x = (i: number) => (n === 1 ? 450 : (i / (n - 1)) * 900);
    const y = (v: number) => 200 - ((v - min) / range) * 180;
    const line = values.map((v, i) => `${x(i)},${y(v)}`).join(' ');
    const area = `0,200 ${line} ${x(n - 1)},200`;

    return (
        <>
            <div
                role="img"
                aria-label={`Grafik sisa saldo dari ${formatRupiahShort(values[0])} menjadi ${formatRupiahShort(values[n - 1])}`}
                className="relative h-[220px]"
            >
                <svg
                    viewBox="0 0 900 220"
                    preserveAspectRatio="none"
                    aria-hidden
                    className="absolute inset-0 size-full"
                >
                    {[20, 80, 140, 200].map((ly) => (
                        <line
                            key={ly}
                            x1="0"
                            y1={ly}
                            x2="900"
                            y2={ly}
                            stroke="#22252B"
                            strokeWidth="1"
                            vectorEffect="non-scaling-stroke"
                        />
                    ))}
                    <polygon points={area} fill="#FFD23F" fillOpacity="0.12" />
                    <polyline
                        points={line}
                        fill="none"
                        stroke="#FFD23F"
                        strokeWidth="3"
                        strokeLinejoin="round"
                        strokeLinecap="round"
                        vectorEffect="non-scaling-stroke"
                    />
                </svg>
                <div className="absolute inset-0 flex">
                    {days.map((d) => (
                        <div
                            key={d.date}
                            className="group relative h-full min-w-0 flex-1 rounded-lg transition-colors hover:bg-brand/5"
                        >
                            <span className="pointer-events-none absolute top-0 left-1/2 z-[2] -translate-x-1/2 translate-y-1.5 rounded-lg bg-brand px-2 py-1.5 font-mono text-xs font-bold whitespace-nowrap text-bg opacity-0 transition-all group-hover:translate-y-0 group-hover:opacity-100">
                                {dayLabel(d.date)} ·{' '}
                                {formatRupiahShort(d.ending_balance)}
                            </span>
                            {days.length <= 40 && (
                                <span
                                    className="absolute left-1/2 -mb-[7px] -ml-[7px] size-3.5 rounded-full border-[3px] border-brand bg-bg transition-transform group-hover:scale-[1.4]"
                                    style={{
                                        bottom: `${((220 - y(d.ending_balance)) / 220) * 100}%`,
                                    }}
                                />
                            )}
                        </div>
                    ))}
                </div>
            </div>
            <AxisLabels days={days} />
        </>
    );
}

function BarsChart({ days }: { days: DailyRow[] }) {
    const max = Math.max(...days.map((d) => d.total_outflow), 1);
    const gap = days.length > 31 ? 'gap-px' : 'gap-[clamp(4px,1.2vw,14px)]';

    return (
        <>
            <div
                role="img"
                aria-label="Grafik belanja harian"
                className={cn('flex h-[200px] pt-[34px]', gap)}
            >
                {days.map((d) => (
                    <div
                        key={d.date}
                        className="group relative flex h-full min-w-0 flex-1 flex-col items-center justify-end"
                    >
                        <span className="pointer-events-none absolute bottom-[calc(100%-2px)] left-1/2 z-[2] -translate-x-1/2 translate-y-1.5 rounded-lg bg-brand px-2 py-1.5 font-mono text-xs font-bold whitespace-nowrap text-bg opacity-0 transition-all group-hover:translate-y-0 group-hover:opacity-100">
                            {dayLabel(d.date)} ·{' '}
                            {formatRupiahShort(d.total_outflow)}
                        </span>
                        <span
                            className="w-full max-w-[52px] rounded-[10px] bg-[#3a3f47] transition-[background,height] duration-300 group-hover:bg-brand"
                            style={{
                                height: `${Math.max(d.total_outflow > 0 ? 2 : 0, (d.total_outflow / max) * 100)}%`,
                            }}
                        />
                    </div>
                ))}
            </div>
            <AxisLabels days={days} />
        </>
    );
}
