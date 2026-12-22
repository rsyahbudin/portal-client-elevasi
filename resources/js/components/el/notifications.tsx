import { Link, router } from '@inertiajs/react';
import * as Menu from '@radix-ui/react-dropdown-menu';
import { Bell, Check, Megaphone, Wallet, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { NotificationRow } from '@/types';

export function notificationTarget(n: NotificationRow): string | null {
    if (n.offer_id) {
return '/investor/penawaran';
}

    if (n.investment_id) {
return `/investor/investasi/${n.investment_id}`;
}

    return null;
}

export function notificationTime(value: string | null): string {
    if (!value) {
return '';
}

    const d = new Date(value);
    const diff = (Date.now() - d.getTime()) / 1000;

    if (diff < 60) {
return 'Baru saja';
}

    if (diff < 3600) {
return `${Math.floor(diff / 60)} menit lalu`;
}

    if (diff < 86_400) {
return `${Math.floor(diff / 3600)} jam lalu`;
}

    if (diff < 7 * 86_400) {
return `${Math.floor(diff / 86_400)} hari lalu`;
}

    return new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }).format(d);
}

/** Ikon & warna per jenis notifikasi: penawaran kuning, pembayaran hijau, ditolak merah. */
export function NotificationIcon({ n }: { n: NotificationRow }) {
    const t = `${n.type ?? ''} ${n.title ?? ''}`.toLowerCase();
    const rejected = t.includes('tolak') || t.includes('reject');
    const Icon = n.offer_id ? Megaphone : rejected ? X : n.payout_id ? Check : n.investment_id ? Wallet : Bell;
    const bg = n.offer_id ? 'bg-brand' : rejected ? 'bg-danger' : 'bg-success';

    return (
        <span className={cn('grid size-9 flex-none place-items-center rounded-[10px] text-bg', bg)}>
            <Icon className="size-[17px]" strokeWidth={2.2} aria-hidden />
        </span>
    );
}

/** Buka notifikasi: tandai dibaca lalu pindah ke halaman terkait. */
export function openNotification(n: NotificationRow) {
    const href = notificationTarget(n);

    if (!n.read_at) {
        router.post(`/investor/notifikasi/${n.id}/baca`, {}, { preserveScroll: true, onSuccess: () => href && router.visit(href) });
    } else if (href) {
        router.visit(href);
    }
}

export function markAllRead() {
    router.post('/investor/notifikasi/baca-semua', {}, { preserveScroll: true });
}

/** Tombol lonceng + daftar notifikasi terbaru (desain InvestorBeranda). */
export function NotificationBell({ items, unread }: { items: NotificationRow[]; unread: number }) {
    return (
        <Menu.Root modal={false}>
            <Menu.Trigger className="el-ibtn" aria-label={`Notifikasi, ${unread} belum dibaca`}>
                <Bell className="size-[19px]" aria-hidden />
                {unread > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 grid h-5 min-w-5 place-items-center rounded-full border-2 border-bg bg-brand px-[5px] text-[11px] font-bold text-bg">
                        {unread > 9 ? '9+' : unread}
                    </span>
                )}
            </Menu.Trigger>
            <Menu.Portal>
                <Menu.Content
                    align="end"
                    sideOffset={10}
                    collisionPadding={12}
                    className="z-50 flex w-[min(320px,calc(100vw-24px))] flex-col gap-0.5 rounded-[20px] border border-line-strong bg-surface p-2.5 text-ink shadow-[0_30px_60px_-20px_rgba(0,0,0,0.7)] data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:slide-in-from-top-1"
                >
                    <div className="flex items-center justify-between px-2 pt-1.5 pb-2">
                        <span className="font-bold">Notifikasi</span>
                        {unread > 0 && (
                            <button type="button" onClick={markAllRead} className="min-h-9 px-1 text-[13px] font-semibold text-brand">
                                Tandai semua dibaca
                            </button>
                        )}
                    </div>
                    {items.length === 0 && <p className="px-3 py-6 text-center text-sm text-dim">Belum ada notifikasi.</p>}
                    {items.map((n) => (
                        <Menu.Item
                            key={n.id}
                            onSelect={() => openNotification(n)}
                            className="flex cursor-pointer gap-3 rounded-xl p-3 outline-none data-[highlighted]:bg-surface-2"
                        >
                            <NotificationIcon n={n} />
                            <span className="flex min-w-0 flex-1 flex-col gap-[3px]">
                                <span className={cn('text-sm leading-[1.35]', n.read_at ? 'font-normal' : 'font-bold')}>{n.title}</span>
                                <span className="text-xs text-dim">{notificationTime(n.created_at)}</span>
                            </span>
                            {!n.read_at && <span className="mt-1.5 size-2 flex-none rounded-full bg-brand" />}
                        </Menu.Item>
                    ))}
                    <Menu.Item asChild>
                        <Link href="/investor/notifikasi" className="mt-1 border-t border-line p-3 text-center text-sm font-semibold text-brand outline-none data-[highlighted]:text-[#ffe27a]">
                            Lihat semua notifikasi
                        </Link>
                    </Menu.Item>
                </Menu.Content>
            </Menu.Portal>
        </Menu.Root>
    );
}
