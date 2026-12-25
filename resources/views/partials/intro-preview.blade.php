{{-- Local motion study only. Use the same mark, loading bar and live hero as the homepage. --}}
<style>{!! file_get_contents(resource_path('css/intro-preview.css')) !!}</style>
@php
    $variants = $headerPreview
        ? ['A' => 'Glide', 'B' => 'Orbit', 'C' => 'Trace', 'D' => 'Pulse']
        : ['A' => 'Glide', 'B' => 'Orbit', 'C' => 'Ember', 'D' => 'Iris'];
@endphp
<div id="motion-review" @if ($headerPreview) data-header @endif role="region" aria-label="Lynx transition preview">
    <div class="motion-options" role="group" aria-label="Transitions">
        @foreach ($variants as $letter => $name)
            <button type="button" data-motion="{{ $letter }}"><b>{{ $letter }}</b> {{ $name }}</button>
        @endforeach
    </div>
    <div class="motion-transport">
        <button type="button" data-replay>Replay</button>
        <input type="range" min="0" max="1000" value="0" aria-label="Scrub transition">
        <button type="button" data-slow aria-pressed="false">½ speed</button>
    </div>
    <a href="/" aria-label="Exit preview" title="Exit preview">×</a>
</div>
