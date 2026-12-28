import { Link, router, usePage } from '@inertiajs/react';
import { Bell, Calculator, KeyRound, LayoutGrid, LogOut, Megaphone, Wallet } from 'lucide-react';
import type { ReactNode } from 'react';
import { Brand } from '@/components/el/brand';
import { useInitials } from '@/hooks/use-initials';
import { cn } from '@/lib/utils';
import type { PortalShared } from '@/types';

/** Menu investor di HP digeser menyamping: tab yang aktif selalu terlihat. */
function showActive(el: Element | null) {
    const nav = el?.closest('nav');

    if (el instanceof HTMLElement && nav) {
        nav.scrollLeft = el.offsetLeft - (nav.clientWidth - el.offsetWidth) / 2;
    }
}

function logout() {
    router.post('/logout', {}, { onFinish: () => router.flushAll() });
}

function LogoutButton({ className }: { className?: string }) {
    return (
        <button type="button" onClick={logout} className={cn('el-ibtn', className)} aria-label="Keluar">
            <LogOut className="size-[18px]" aria-hidden />
        </button>
    );
}

function Avatar({ name }: { name: string }) {
    const initials = useInitials()(name || '?');

    return (
        <span className="grid size-[38px] flex-none place-items-center rounded-full bg-line-strong text-[13px] font-bold">
            {initials}
        </span>
    );
}

/** Menu samping klien: cakupan PIN, Proyek Saya, daftar proyek + progres, pengawas. */
function ClientSidebar({ portal, path }: { portal: PortalShared; path: string }) {
    const projects = portal.projects ?? [];

    return (
        <>
            <div className="flex items-center justify-between gap-3">
                <Brand href="/dashboard" />
                <LogoutButton className="nav:hidden" />
            </div>

            {portal.label && (
                <div className="hidden flex-col gap-1 rounded-2xl border border-line-strong bg-surface-2 p-3.5 nav:flex">
                    <span className="el-label">{portal.scope === 'work_site' ? 'PIN Kawasan' : 'PIN Proyek'}</span>
                    <span className="font-bold">{portal.label}</span>
                    {portal.scope === 'work_site' && (
                        <span className="text-xs text-dim">{projects.length} proyek terhubung</span>
                    )}
                </div>
            )}

            <nav aria-label="Navigasi" className="hidden flex-col gap-1 nav:flex">
                <Link href="/dashboard" prefetch className="el-navi" aria-current={path === '/dashboard' ? 'page' : undefined}>
                    <LayoutGrid className="size-[18px]" aria-hidden />
                    Proyek Saya
                </Link>
                {projects.length > 0 && (
                    <>
                        <span className="el-label px-3 pt-[18px] pb-1.5 !text-faint">Proyek</span>
                        {projects.map((p) => {
                            const active = path.startsWith(`/projects/${p.id}/`);

                            return (
                                <Link
                                    key={p.id}
                                    href={`/projects/${p.id}/reports`}
                                    prefetch
                                    className="el-navi"
                                    aria-current={active ? 'page' : undefined}
                                >
                                    <span
                                        className={cn(
                                            'size-2 flex-none rounded-full',
                                            active ? 'bg-bg' : p.done ? 'bg-success' : 'bg-brand',
                                        )}
                                        aria-hidden
                                    />
                                    <span className="min-w-0 flex-1 truncate">{p.name}</span>
                                    <span className={cn('font-mono text-xs', active ? 'text-bg' : 'text-dim')}>
                                        {p.pct === null ? '—' : `${Math.round(p.pct)}%`}
                                    </span>
                                </Link>
                            );
                        })}
                    </>
                )}
            </nav>

            <div className="mt-auto hidden items-center gap-2.5 border-t border-line pt-4 nav:flex">
                <Avatar name={portal.viewer_name ?? ''} />
                <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-sm font-semibold">{portal.viewer_name ?? 'Pengawas'}</span>
                    <span className="text-xs text-dim">Pengawas</span>
                </span>
                <LogoutButton />
            </div>
        </>
    );
}

const INVESTOR_NAV = [
    { href: '/investor', label: 'Investasi', icon: Wallet, match: (p: string) => p === '/investor' || p.startsWith('/investor/investasi') },
    { href: '/investor/penawaran', label: 'Penawaran', icon: Megaphone, badge: 'offers' as const },
    { href: '/investor/kalkulator', label: 'Kalkulator', icon: Calculator },
    { href: '/investor/notifikasi', label: 'Notifikasi', icon: Bell, badge: 'unread' as const },
    { href: '/investor/akun', label: 'Akun & password', icon: KeyRound },
];

/** Menu samping investor. Di HP: menu jadi satu baris yang bisa digeser. */
function InvestorSidebar({ portal, path }: { portal: PortalShared; path: string }) {
    const name = portal.viewer_name ?? portal.investor?.name ?? '';
    const counts = { offers: portal.investor?.open_offers ?? 0, unread: portal.unread ?? 0 };

    return (
        <>
            <div className="flex items-center justify-between gap-3">
                <Brand href="/investor" badge="INVESTOR" />
                <LogoutButton className="nav:hidden" />
            </div>

            <div className="hidden items-center gap-3 rounded-2xl border border-line-strong bg-surface-2 p-3.5 nav:flex">
                <Avatar name={name} />
                <span className="flex min-w-0 flex-col">
                    <span className="truncate font-bold">{name || 'Investor'}</span>
                    <span className="text-xs text-dim">{portal.must_change_password ? 'Ganti password dulu' : `${portal.investor?.active_count ?? 0} MOU aktif`}</span>
                </span>
            </div>

            <nav
                aria-label="Navigasi"
                className="-mx-4 flex gap-1 overflow-x-auto px-4 [scrollbar-width:none] nav:mx-0 nav:flex-col nav:overflow-visible nav:px-0"
            >
                {(portal.must_change_password ? [] : INVESTOR_NAV).map((item) => {
                    const active = item.match ? item.match(path) : path.startsWith(item.href);
                    const count = item.badge ? counts[item.badge] : 0;
                    const Icon = item.icon;

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            prefetch
                            ref={active ? showActive : undefined}
                            className="el-navi flex-none"
                            aria-current={active ? 'page' : undefined}
                        >
                            <Icon className="size-[18px]" aria-hidden />
                            {item.label}
                            {count > 0 && (
                                <span className="el-badge !ml-1 nav:!ml-auto">{count > 9 ? '9+' : count}</span>
                            )}
                        </Link>
                    );
                })}
            </nav>

            <button type="button" onClick={logout} className="el-navi mt-auto hidden w-full border-t border-line !rounded-none pt-4 nav:flex">
                <LogOut className="size-[18px]" aria-hidden />
                Keluar
            </button>
        </>
    );
}

/** Kerangka Portal: menu samping 248px + isi; di bawah 860px menu samping jadi bar atas. */
export function PortalShell({ children }: { children: ReactNode }) {
    const page = usePage<{ portal: PortalShared }>();
    const portal = page.props.portal;
    const path = page.url.split('?')[0];
    const isInvestor = portal?.kind === 'investor';

    return (
        <div className="flex min-h-svh w-full flex-col bg-bg text-ink nav:flex-row">
            <aside
                className={cn(
                    'z-30 flex flex-none flex-col gap-[26px] border-b border-line bg-side px-4 py-[22px]',
                    'nav:sticky nav:top-0 nav:h-svh nav:w-[248px] nav:overflow-y-auto nav:border-r nav:border-b-0',
                    isInvestor && 'gap-3.5 nav:gap-[26px]',
                )}
            >
                {isInvestor ? <InvestorSidebar portal={portal} path={path} /> : <ClientSidebar portal={portal} path={path} />}
            </aside>
            <main className="min-w-0 flex-1 p-[clamp(20px,4vw,44px)]">
                <div className="mx-auto flex w-full max-w-[1180px] flex-col gap-6">{children}</div>
            </main>
        </div>
    );
}
