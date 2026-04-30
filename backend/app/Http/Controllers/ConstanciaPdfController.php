<?php

namespace App\Http\Controllers;

use App\Models\Estudiante;
use Barryvdh\DomPDF\Facade\Pdf;
use Carbon\Carbon;
use Illuminate\Http\Request;

class ConstanciaPdfController extends Controller
{
    public function __invoke(Request $request)
    {
        if (! function_exists('imagecreatetruecolor')) {
            return response()->json([
                'message' => 'DomPDF requiere la extensión PHP GD (imagecreatetruecolor). Activa extension=gd en el php.ini que usa este servidor y reinicia Apache/nginx o PHP-FPM. Comprueba la ruta GET /health/php-gd en el mismo host.',
                'php_ini' => php_ini_loaded_file() ?: '(ninguno)',
                'sapi' => PHP_SAPI,
            ], 500);
        }

        $validated = $request->validate([
            'cedula' => 'required|string|max:128',
        ]);

        $estudiante = Estudiante::query()
            ->where('cedula', $validated['cedula'])
            ->first();

        if (! $estudiante) {
            return response()->json(['message' => 'No se encontró la cédula.'], 404);
        }

        $bgPath = public_path('background-pdf.png');
        if (! is_file($bgPath)) {
            return response()->json(['message' => 'Fondo PDF no configurado (public/background-pdf.png).'], 500);
        }

        /** Ruta relativa al proyecto (chroot = base_path) para que DomPDF abra el PNG sin data URI */
        $bgPublicRelative = 'public/background-pdf.png';

        $base = rtrim((string) config('app.frontend_url'), '/');
        $verifyUrl = $base.'/cedulas-profesionales/busqueda?cedula='.rawurlencode($estudiante->cedula);
        $qrUrl = 'https://quickchart.io/qr?text='.rawurlencode($verifyUrl).'&size=200&margin=2';
        $qrDataUrl = $this->fetchQrAsDataUrl($qrUrl);

        Carbon::setLocale('es');
        $fechaLine = Carbon::now()->isoFormat('dddd D [de] MMMM [de] YYYY');

        $fechaTitulacion = $this->formatFechaConstancia($estudiante->anioRegistro ?? '');
        /** Misma fuente de datos; si luego hay campo aparte de expedición, sustituir aquí */
        $fechaExpedicion = $fechaTitulacion;

        $cadena = $this->buildCadenaOriginal($estudiante);
        $fechaActual = Carbon::now()->isoFormat('dddd D [de] MMMM [de] YYYY');
        
        $pdf = Pdf::loadView('pdf.constancia', [
            'e' => $estudiante,
            'bgPublicRelative' => $bgPublicRelative,
            'verifyUrl' => $verifyUrl,
            'qrUrl' => $qrUrl,
            'qrDataUrl' => $qrDataUrl,
            'fechaLine' => $fechaLine,
            'fechaTitulacion' => $fechaTitulacion,
            'fechaExpedicion' => $fechaExpedicion,
            'cadena' => $cadena,
            'fechaActual' => $fechaActual,
        ]);

        $pdf->setPaper('letter', 'portrait');
        /** Debe coincidir con chroot (base del proyecto) para resolver public/background-pdf.png */
        $pdf->setBasePath(str_replace('\\', '/', base_path()));

        return $pdf->download($this->safePdfFileName($estudiante));
    }

    /** Fechas tipo 17/02/1997 si viene como YYYY-MM-DD */
    private function formatFechaConstancia(?string $raw): string
    {
        $s = trim((string) $raw);
        if ($s === '') {
            return '—';
        }
        if (preg_match('/^(\d{4})-(\d{2})-(\d{2})/', $s, $m)) {
            return "{$m[3]}/{$m[2]}/{$m[1]}";
        }

        return $s;
    }

    private function buildCadenaOriginal(Estudiante $e): string
    {
        $esc = static fn (?string $v): string => str_replace('|', '/', trim((string) $v));

        return '||CEDULA|'.$esc($e->nombre).'|'.$esc($e->primerApellido).'|'.$esc($e->segundoApellido).'|'
            .$esc($e->institucion).'|'.$esc($e->profesion).'|'.$esc($e->anioRegistro).'|'.$esc($e->cedula).'|'
            .$esc($e->entidad).'|'.$esc($e->genero).'||';
    }

    private function safePdfFileName(Estudiante $e): string
    {
        $raw = 'CONSTANCIA_'.$e->nombre.'_'.$e->primerApellido.'_'.$e->cedula;
        $invalid = ['\\', '/', ':', '*', '?', '"', '<', '>', '|'];
        $safe = str_replace($invalid, ' ', $raw);
        $safe = preg_replace('/\s+/u', ' ', (string) $safe);

        return trim($safe).'.pdf';
    }

    /** Incrusta el QR en el PDF sin depender de img remota en DomPDF */
    private function fetchQrAsDataUrl(string $qrUrl): ?string
    {
        $ctx = stream_context_create(['http' => ['timeout' => 8]]);
        $bin = @file_get_contents($qrUrl, false, $ctx);
        if ($bin === false || $bin === '') {
            return null;
        }

        return 'data:image/png;base64,'.base64_encode($bin);
    }
}
