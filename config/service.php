<?php

return [
    'mode' => env('SERVICE_MODE', 'standard'),
    'tagline' => env('SERVICE_TAGLINE'),
    'contact' => [
        'email' => env('LYNCLAVE_PUBLIC_EMAIL', 'lynclavepg@gmail.com'),
        'whatsapp' => env('LYNCLAVE_PUBLIC_WHATSAPP', '60164269621'),
        'meeting' => env('LYNCLAVE_PUBLIC_MEETING_URL'),
    ],
    'pdf_browser' => env('SERVICE_PDF_BROWSER'),
    'demo' => [
        'enabled' => env('LYNCLAVE_DEMO_ENABLED', false),
        'guided' => env('LYNCLAVE_GUIDED_DEMO_ENABLED', false),
        'provisioning' => env('LYNCLAVE_DEMO_PROVISIONING_ENABLED', true),
        'reset' => env('LYNCLAVE_DEMO_RESET_ENABLED', true),
        'pdf' => env('LYNCLAVE_DEMO_PDF_ENABLED', true),
        'lifetime' => (int) env('LYNCLAVE_DEMO_LIFETIME_MINUTES', 120),
        'idle' => (int) env('LYNCLAVE_DEMO_IDLE_TIMEOUT_MINUTES', 30),
        'capacity' => (int) env('LYNCLAVE_DEMO_MAX_CONCURRENT_WORKSPACES', 20),
        'resets' => (int) env('LYNCLAVE_DEMO_MAX_RESETS', 3),
        'limits' => [
            'customers' => 100, 'sites' => 150, 'equipment' => 250, 'jobs' => 300,
            'maintenance' => 100, 'evidence' => 10,
            'contacts' => 300,
            'reports' => (int) env('LYNCLAVE_DEMO_MAX_REPORTS', 20),
        ],
    ],
];
