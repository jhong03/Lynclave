<!doctype html>
<html lang="{{ $locale }}">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'">
<title>{{ __('service.report', [], $locale) }}</title>
<style>
@page { size: A4; margin: 18mm; }
* { box-sizing: border-box; }
body { color:#111315; font: 11pt/1.55 "Noto Sans CJK SC", "Microsoft YaHei", Arial, sans-serif; margin:0; overflow-wrap:anywhere; }
header { border-bottom: 2px solid #2563eb; margin-bottom: 20pt; padding-bottom: 14pt; }
h1 { margin: 5pt 0 0; font-size: 28pt; line-height:1.22; }
h2 { margin: 18pt 0 5pt; font-size: 14pt; break-after: avoid; }
p { margin: 0 0 6pt; white-space:pre-wrap; }
small, dt { color:#46505c; }
dl { display:grid; grid-template-columns:1fr 1fr; gap:10pt; }
dd { margin:0; font-weight:600; }
li { break-inside:avoid; }
</style>
</head>
<body>
<header>
  <small>{{ $report['workspace'] }} · {{ $report['job']['number'] }} / {{ $version }}</small>
  <h1>{{ __('service.report', [], $locale) }}</h1>
  @if($report['demo']) <small>{{ __('service.sample_data', [], $locale) }}</small> @endif
</header>
<h2>{{ $report['job']['title'] }}</h2>
<dl>
  <div><dt>{{ __('service.customer', [], $locale) }}</dt><dd>{{ $report['customer'] }}</dd></div>
  <div><dt>{{ __('service.site', [], $locale) }}</dt><dd>{{ $report['site']['name'] }}</dd></div>
  <div><dt>{{ __('service.address', [], $locale) }}</dt><dd>{{ $report['site']['address'] }}</dd></div>
  <div><dt>{{ __('service.completed', [], $locale) }}</dt><dd>{{ \Illuminate\Support\Carbon::parse($report['job']['completed_at'])->timezone($report['timezone'])->locale($locale)->isoFormat('LLL') }}</dd></div>
</dl>
<h2>{{ __('service.checklist', [], $locale) }}</h2>
<ul>@foreach($report['checklist'] as $label) <li>{{ __('service.'.$label, [], $locale) }}</li> @endforeach</ul>
@if(count($report['equipment']))
<h2>{{ __('service.equipment', [], $locale) }}</h2>
<ul>@foreach($report['equipment'] as $asset) <li>{{ $asset }}</li> @endforeach</ul>
@endif
@if(count($report['evidence']))
<h2>{{ __('service.evidence', [], $locale) }}</h2>
<ul>@foreach($report['evidence'] as $sample) <li>{{ __('service.evidence_'.$sample, [], $locale) }}</li> @endforeach</ul>
@endif
<h2>{{ __('service.notes', [], $locale) }}</h2>
<p>{{ $report['job']['completion_notes'] }}</p>
</body>
</html>
