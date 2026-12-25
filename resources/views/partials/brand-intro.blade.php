@php
    $study = app()->environment('local') ? request()->query('intro') : null;
    $headerPreview = $study === 'header';
    $legacyPreview = $study === 'preview';
    $motionPreview = $headerPreview || $legacyPreview;
@endphp
<div id="lynclave-intro" class="lynclave-intro{{ $legacyPreview ? '' : ' lynclave-intro-header' }}" data-progress="shell" aria-hidden="true" inert hidden>
    <div class="lynclave-intro-lockup">
        <div class="lynclave-intro-mark">
            <span class="lynclave-ember">
                <svg viewBox="0 0 100 52" preserveAspectRatio="none" focusable="false">
                    <path fill="#3b74ff" d="M3 39C8 25 24 29 37 17C41 13 45 8 46 2C53 9 53 16 48 23C60 24 76 10 96 4C88 12 89 23 74 32C82 32 91 28 98 27C87 40 71 39 57 44C39 50 10 54 3 39Z"/>
                    <path fill="#74e8ff" d="M11 37C16 28 31 33 44 24C50 21 54 16 57 12C58 20 55 25 51 28C64 28 72 23 82 18C71 34 56 35 42 40C30 44 16 47 11 37Z"/>
                    <path fill="#d0faff" d="M14 37C20 32 30 35 40 30C44 28 47 26 50 23C47 31 40 36 31 39C24 42 16 41 14 37Z"/>
                </svg>
            </span>
            <img class="lynclave-logo" src="/brand/lynclave-lynx.webp" alt="" width="256" height="256">
        </div>
        <span>Lynclave</span>
        <span class="lynclave-intro-progress"></span>
    </div>
</div>
@if ($motionPreview)
    @include('partials.intro-preview')
@endif
{{-- Start before hydration so the progress bar can follow actual page readiness. --}}
<script>
    (() => {
        {!! file_get_contents(resource_path($legacyPreview ? 'js/intro-motion.js' : 'js/header-motion.js')) !!}
        {!! file_get_contents(resource_path($motionPreview ? 'js/intro-preview.js' : 'js/intro-home.js')) !!}
    })();
</script>
