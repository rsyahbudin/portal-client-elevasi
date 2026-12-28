/** Info sesi Portal Client — bukan akun, cuma cakupan PIN yang sedang aktif di session. */
export type PortalShared = {
    /** Jenis sesi: klien (PIN) atau investor (email + password). null = belum masuk. */
    kind: 'client' | 'investor' | null;
    /** Notifikasi investor belum dibaca (null untuk klien). */
    unread: number | null;
    scope: 'project' | 'work_site' | null;
    label: string | null;
    viewer_name: string | null;
    /** Masuk dengan password sementara dari Elevasi: wajib diganti dulu. */
    must_change_password?: boolean;
    /** Sidebar klien: proyek dalam cakupan PIN + progres fisik (null untuk investor). */
    projects:
        | { id: number; name: string; pct: number | null; done: boolean }[]
        | null;
    /** Sidebar investor: MOU aktif & penawaran belum dijawab (null untuk klien). */
    investor: {
        name: string | null;
        active_count: number;
        open_offers: number;
    } | null;
};
