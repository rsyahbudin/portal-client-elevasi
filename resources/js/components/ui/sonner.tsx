import { Toaster as Sonner, type ToasterProps } from 'sonner';
import { useFlashToast } from '@/hooks/use-flash-toast';

/** Toast gaya desain Portal: sukses kuning di tengah bawah, lainnya panel gelap. */
function Toaster({ ...props }: ToasterProps) {
    useFlashToast();

    return (
        <Sonner
            theme="dark"
            className="toaster group"
            position="bottom-center"
            toastOptions={{
                classNames: {
                    toast: '!rounded-2xl !font-semibold',
                    success: '!bg-brand !text-bg !border-brand',
                    error: '!bg-[#2a1414] !text-danger-ink !border-[#7a2a2a]',
                },
            }}
            style={
                {
                    '--normal-bg': 'var(--color-surface)',
                    '--normal-text': 'var(--color-ink)',
                    '--normal-border': 'var(--color-line-strong)',
                } as React.CSSProperties
            }
            {...props}
        />
    );
}

export { Toaster };
