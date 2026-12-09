import { Head, Link, router } from '@inertiajs/react';
import { Bell, CheckCheck } from 'lucide-react';
import { Paginator } from '@/components/paginator';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { NotificationRow } from '@/types';

interface Props {
    notifications: {
        data: NotificationRow[];
        current_page: number;
        last_page: number;
    };
    erpUnreachable: boolean;
}

function target(n: NotificationRow): string | null {
    if (n.offer_id) {
        return '/investor/penawaran';
    }

    if (n.investment_id) {
        return `/investor/investasi/${n.investment_id}`;
    }

    return null;
}

function timeText(value: string | null): string {
    if (!value) {
        return '';
    }

    return new Intl.DateTimeFormat('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    }).format(new Date(value));
}

export default function InvestorNotifications({
    notifications,
    erpUnreachable,
}: Props) {
    const hasUnread = notifications.data.some((n) => !n.read_at);

    const open = (n: NotificationRow) => {
        const href = target(n);

        if (!n.read_at) {
            router.post(
                `/investor/notifikasi/${n.id}/baca`,
                {},
                {
                    preserveScroll: true,
                    onSuccess: () => href && router.visit(href),
                },
            );
        } else if (href) {
            router.visit(href);
        }
    };

    return (
        <>
            <Head title="Notifikasi" />
            <div className="flex flex-col gap-5 p-4 sm:p-6 lg:p-8">
                <header className="flex flex-wrap items-end justify-between gap-3">
                    <h1 className="font-serif text-3xl font-semibold tracking-tight">
                        Notifikasi
                    </h1>
                    {hasUnread && (
                        <Button
                            size="sm"
                            variant="outline"
                            onClick={() =>
                                router.post(
                                    '/investor/notifikasi/baca-semua',
                                    {},
                                    { preserveScroll: true },
                                )
                            }
                        >
                            <CheckCheck className="mr-1 size-4" /> Tandai semua
                            dibaca
                        </Button>
                    )}
                </header>

                {erpUnreachable && (
                    <Alert variant="destructive">
                        <AlertTitle>Data tidak bisa dimuat</AlertTitle>
                        <AlertDescription>
                            Coba muat ulang halaman beberapa saat lagi.
                        </AlertDescription>
                    </Alert>
                )}

                {notifications.data.length === 0 && !erpUnreachable && (
                    <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border bg-card/50 px-6 py-16 text-center">
                        <Bell className="size-10 text-muted-foreground/40" />
                        <p className="font-medium">Belum ada notifikasi</p>
                    </div>
                )}

                {notifications.data.length > 0 && (
                    <div className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
                        {notifications.data.map((n) => (
                            <button
                                key={n.id}
                                type="button"
                                onClick={() => open(n)}
                                className={cn(
                                    'flex w-full items-start gap-3 p-4 text-left transition-colors hover:bg-secondary/60',
                                    !n.read_at && 'bg-primary/5',
                                )}
                            >
                                <span
                                    className={cn(
                                        'mt-1.5 size-2 shrink-0 rounded-full',
                                        n.read_at
                                            ? 'bg-transparent'
                                            : 'bg-primary',
                                    )}
                                    aria-hidden
                                />
                                <span className="min-w-0 flex-1">
                                    <span className="block text-sm font-medium">
                                        {n.title}
                                    </span>
                                    {n.body && (
                                        <span className="mt-0.5 block text-sm text-muted-foreground">
                                            {n.body}
                                        </span>
                                    )}
                                    <span className="mt-1 block text-xs text-muted-foreground">
                                        {timeText(n.created_at)}
                                    </span>
                                </span>
                            </button>
                        ))}
                    </div>
                )}

                <Paginator
                    currentPage={notifications.current_page}
                    lastPage={notifications.last_page}
                    onNavigate={(page) =>
                        router.get(
                            '/investor/notifikasi',
                            { page },
                            { preserveScroll: true },
                        )
                    }
                />

                <Link
                    href="/investor"
                    className="text-sm text-primary hover:underline"
                >
                    Kembali ke investasi
                </Link>
            </div>
        </>
    );
}
