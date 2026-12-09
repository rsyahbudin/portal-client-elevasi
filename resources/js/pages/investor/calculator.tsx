import { Head } from '@inertiajs/react';
import { InvestorNav } from '@/components/investor/investor-nav';
import {
    ReturnCalculator,
    ReturnRuleInfo,
} from '@/components/investor/return-calculator';
import type { ReturnRates } from '@/lib/investment-return';

export default function InvestorCalculator({ rates }: { rates: ReturnRates }) {
    return (
        <>
            <Head title="Kalkulator Imbal Hasil" />
            <div className="flex flex-col gap-6 p-4 sm:p-6 lg:p-8">
                <header>
                    <h1 className="flex items-center gap-1 font-serif text-3xl font-semibold tracking-tight sm:text-4xl">
                        Kalkulator imbal hasil <ReturnRuleInfo rates={rates} />
                    </h1>
                    <p className="mt-2 text-sm text-muted-foreground sm:text-base">
                        {rates.monthly_rate}% per bulan, maksimal{' '}
                        {rates.max_rate}% per MOU.
                    </p>
                </header>
                <InvestorNav active="calculator" />
                <div className="max-w-3xl">
                    <ReturnCalculator rates={rates} />
                </div>
            </div>
        </>
    );
}
