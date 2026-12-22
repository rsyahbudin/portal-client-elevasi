import { PortalShell } from '@/components/el/portal-shell';

export default function AppLayout({ children }: { children: React.ReactNode }) {
    return <PortalShell>{children}</PortalShell>;
}
