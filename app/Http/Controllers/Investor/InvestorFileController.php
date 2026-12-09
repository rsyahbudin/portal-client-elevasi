<?php

namespace App\Http\Controllers\Investor;

use App\Http\Controllers\Controller;
use App\Services\ErpApiClient;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

/**
 * Proxy file investor (foto laporan harian, MOU, bukti transfer). Token
 * Bearer hanya dipakai di server; ERP memeriksa kepemilikan investasi.
 */
class InvestorFileController extends Controller
{
    public function media(Request $request, int $investment, int $media): StreamedResponse
    {
        $query = $request->boolean('download') ? '?download=1' : '';

        return $this->stream("/investor/investments/{$investment}/media/{$media}{$query}");
    }

    public function mediaThumbnail(int $investment, int $media): Response
    {
        $thumbnail = (new ErpApiClient)->thumbnail("/investor/investments/{$investment}/media/{$media}/thumbnail");
        abort_if($thumbnail === null, 404);

        return response($thumbnail['body'], 200, [
            'Content-Type' => $thumbnail['mime'],
            'Content-Disposition' => 'inline',
            'Cache-Control' => 'private, max-age=3600',
        ]);
    }

    /** Scan MOU bertanda tangan bila ada, selain itu PDF Surat Perjanjian. `?inline=1` = tampil. */
    public function mou(Request $request, int $investment): StreamedResponse
    {
        $query = $request->boolean('inline') ? '?inline=1' : '';

        return $this->stream("/investor/investments/{$investment}/mou{$query}", cache: false);
    }

    public function proof(Request $request, int $investment, int $payout): StreamedResponse
    {
        $query = $request->boolean('inline') ? '?inline=1' : '';

        return $this->stream("/investor/investments/{$investment}/payouts/{$payout}/proof{$query}", cache: false);
    }

    private function stream(string $path, bool $cache = true): StreamedResponse
    {
        $response = (new ErpApiClient)->streamFile($path);
        abort_unless($response->successful(), $response->status());

        $body = $response->toPsrResponse()->getBody();
        $headers = [
            'Content-Type' => $response->header('Content-Type') ?: 'application/octet-stream',
            'Content-Disposition' => $response->header('Content-Disposition') ?: 'inline',
            'Cache-Control' => $cache ? 'private, max-age=3600' : 'private, no-store',
        ];
        if ($length = $response->header('Content-Length')) {
            $headers['Content-Length'] = $length;
        }

        return new StreamedResponse(function () use ($body) {
            while (! $body->eof()) {
                echo $body->read(8192);
                flush();
            }
            $body->close();
        }, 200, $headers);
    }
}
