<?php

namespace Tests\Feature;

use Tests\TestCase;

final class CompanyPagesTest extends TestCase
{
    public function test_company_pages_are_public_in_both_modes_without_provisioning_a_workspace(): void
    {
        $this->withoutVite();
        $channels = ['email' => 'contact@example.test', 'whatsapp' => null, 'meeting' => null];
        config(['service.contact' => $channels]);

        foreach (['demo', 'standard'] as $mode) {
            config(['service.mode' => $mode]);
            foreach (['products', 'services', 'education', 'contact'] as $section) {
                $this->get('/'.$section)->assertOk()
                    ->assertInertia(fn ($page) => $page->component('service/company')
                        ->where('section', $section)
                        ->where('standardAvailable', $mode === 'standard')
                        ->where('channels', $section === 'contact' ? $channels : null))
                    ->assertSessionMissing('demo_token');
            }
        }
    }

    public function test_demo_mode_allows_only_the_exact_public_paths(): void
    {
        config(['service.mode' => 'demo']);
        foreach (['/login', '/work', '/services/private', '/contact/submissions', '/products/download'] as $path) {
            $this->get($path)->assertNotFound();
        }
    }
}
