import { Head, router } from '@inertiajs/react';
import { Bell } from 'lucide-react';
import {
    markAllRead,
    NotificationIcon,
    notificationTime,
    openNotification,
} from '@/components/el/notifications';
import { EmptyState, ErpAlert } from '@/components/el/states';
import { Paginator } from '@/components/paginator';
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

export default function InvestorNotifications({
    notifications,
    erpUnreachable,
}: Props) {
    const unread = notifications.data.filter((n) => !n.read_at).length;

    return (
        <>
            <Head title="Notifikasi" />

            <div className="flex flex-wrap items-end justify-between gap-4">
                <div className="flex flex-col gap-2">
                    <span className="font-mono text-xs tracking-[0.12em] text-brand">
                        KOTAK MASUK
                    </span>
                    <h1 className="el-display text-[clamp(40px,5.4vw,72px)] leading-[0.92] tracking-[-0.045em]">
                        Notifikasi
                    </h1>
                </div>
                {unread > 0 && (
                    <button
                        type="button"
                        className="el-btn el-btn-out"
                        onClick={markAllRead}
                    >
                        Tandai semua dibaca
                    </button>
                )}
            </div>

            {erpUnreachable && <ErpAlert />}

            {!erpUnreachable && notifications.data.length === 0 && (
                <EmptyState icon={Bell} title="Belum ada notifikasi">
                    Kabar penarikan dan penawaran baru akan muncul di sini.
                </EmptyState>
            )}

            {notifications.data.length > 0 && (
                <section className="flex flex-col gap-1 rounded-[26px] border border-line bg-side p-2">
                    {notifications.data.map((n) => (
                        <button
                            key={n.id}
                            type="button"
                            onClick={() => openNotification(n)}
                            className={cn(
                                'flex w-full items-start gap-3.5 rounded-[18px] p-4 text-left transition-colors hover:bg-surface-2',
                                !n.read_at && 'bg-surface',
                            )}
                        >
                            <NotificationIcon n={n} />
                            <span className="flex min-w-0 flex-1 flex-col gap-1">
                                <span
                                    className={cn(
                                        'text-[15px] leading-[1.35]',
                                        n.read_at ? 'font-medium' : 'font-bold',
                                    )}
                                >
                                    {n.title}
                                </span>
                                {n.body && (
                                    <span className="text-sm leading-normal text-dim">
                                        {n.body}
                                    </span>
                                )}
                                <span className="font-mono text-xs text-faint">
                                    {notificationTime(n.created_at)}
                                </span>
                            </span>
                            {!n.read_at && (
                                <span
                                    className="mt-2 size-2 flex-none rounded-full bg-brand"
                                    aria-label="Belum dibaca"
                                />
                            )}
                        </button>
                    ))}
                </section>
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
        </>
    );
}
