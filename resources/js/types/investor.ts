/** Bentuk data dari ERP `api/v1/investor/*` (InvestmentPresenter / InvestorPortalData). */
export type InvestmentStatus = 'active' | 'completed' | 'cancelled';
export type PayoutStatus =
    'requested' | 'approved' | 'paid' | 'rejected' | 'cancelled';

/** Satu investasi = satu MOU per proyek. */
export interface InvestmentRow {
    id: number;
    project: {
        id: number;
        name: string;
        location: string | null;
        phase_label: string;
        closed: boolean;
        status: string;
    };
    issuer: { id: number; name: string; code: string | null } | null;
    mou_number: string | null;
    mou_date: string | null;
    start_date: string;
    duration_min_months: number | null;
    duration_max_months: number | null;
    end_date: string | null;
    status: InvestmentStatus;
    status_label: string;
    has_mou_file: boolean;
    has_agreement: boolean;
    mou_url: string | null;
    open_payouts: number;
    amount: number;
    paid_principal: number;
    remaining_principal: number;
    available_principal: number;
    paid_return: number;
    accrued_return: number;
    months: number;
    rate: number;
    /** Persen hak bagi hasil MOU ini (ERP lama belum mengirimnya). */
    monthly_rate?: number;
    max_rate?: number;
}

export interface PayoutRow {
    id: number;
    principal_amount: number;
    return_amount: number;
    total_amount: number;
    return_rate: number;
    status: PayoutStatus;
    status_label: string;
    requested_by: string | null;
    requested_at: string | null;
    note: string | null;
    scheduled_date: string | null;
    paid_at: string | null;
    has_proof: boolean;
    rejected_reason: string | null;
}

/** Tahapan administrasi proyek dari ERP (pipeline + jenis & tanggal dokumen, tanpa nomor/nilai). */
export interface AdministrationStep {
    stage: string;
    number: number;
    label: string;
    state: 'done' | 'current' | 'behind' | 'unfilled' | 'upcoming';
    date: string | null;
    note: string | null;
    documents: { label: string; date: string | null }[];
}

export interface ProjectInfo {
    phase_label: string;
    closed: boolean;
    stage_label: string | null;
    stage_number: number | null;
    total_stages: number;
    progress_pct: number | null;
    start_date: string | null;
    end_date: string | null;
    chart: {
        week: string;
        week_label: string;
        planned_pct: number;
        actual_pct: number | null;
    }[];
    report_count: number;
    /** Kosong bila ERP belum versi yang mengirim tahapan. */
    administration?: AdministrationStep[];
}

export interface OfferRow {
    id: number;
    title: string;
    description: string | null;
    project: { id: number; name: string } | null;
    target_amount: number | null;
    min_amount: number | null;
    estimated_months: number | null;
    closes_at: string | null;
    status: 'open' | 'closed';
    open: boolean;
    my_response: {
        interest: 'interested' | 'not_interested';
        planned_amount: number | null;
        note: string | null;
    } | null;
}

export interface NotificationRow {
    id: string;
    type: string | null;
    title: string | null;
    body: string | null;
    investment_id: number | null;
    payout_id: number | null;
    offer_id: number | null;
    read_at: string | null;
    created_at: string | null;
}
