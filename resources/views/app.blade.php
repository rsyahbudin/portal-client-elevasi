<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" class="dark">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">

        {{-- Warna alas harus sudah benar SEBELUM app.css termuat (tidak berkedip). Sama dengan --background
             di resources/css/app.css. Desain Portal hanya tema gelap. --}}
        <style>
            html {
                background-color: #0c0d0f;
                color-scheme: dark;
            }
        </style>

        <link rel="icon" href="/images/logo-elevasi-favicon.gif" type="image/gif">
        <link rel="apple-touch-icon" href="/images/logo-elevasi-favicon.gif">

        @fonts

        @viteReactRefresh
        @vite(['resources/css/app.css', 'resources/js/app.tsx', "resources/js/pages/{$page['component']}.tsx"])
        <x-inertia::head>
            <title>{{ config('app.name', 'Laravel') }}</title>
        </x-inertia::head>
    </head>
    <body class="font-sans antialiased">
        <x-inertia::app />
    </body>
</html>
