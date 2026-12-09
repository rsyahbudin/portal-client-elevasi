/** Info sesi Portal Client — bukan akun, cuma cakupan PIN yang sedang aktif di session. */
export type PortalShared = {
    /** Jenis sesi: klien (PIN) atau investor (email + password). null = belum masuk. */
    kind: 'client' | 'investor' | null;
    /** Notifikasi investor belum dibaca (null untuk klien). */
    unread: number | null;
    scope: 'project' | 'work_site' | null;
    label: string | null;
    viewer_name: string | null;
};
