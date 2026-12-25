<?php

namespace App\Domain\Demo;

use App\Domain\Core\WorkspaceContext;
use App\Domain\Service\JobWorkflow;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

final class DemoDataset
{
    public function seed(WorkspaceContext $workspace): void
    {
        $services = ['HVAC', 'Electrical', 'Plumbing', 'IT', 'Cleaning', 'Inspection'];
        $customers = ['Taman Aurora Retail', 'Seri Bayu Offices', '新光商业中心', 'Vista Senja Logistics', 'Ruang Temu Studios', 'Sinar Reka Facilities'];
        $towns = ['Kuala Lumpur', 'Petaling Jaya', 'Shah Alam', 'Subang Jaya', 'Cyberjaya'];
        $technicians = [];

        foreach (['Aina Idris', 'Daniel Lim', 'Hafiz Rahman', 'Mei Tan', 'Arun Kumar'] as $index => $name) {
            $technicians[] = $workspace->insert('technicians', ['name' => $name, 'persona' => 'technician-'.($index + 1)]);
        }

        $locations = [];
        for ($i = 0; $i < 30; $i++) {
            $name = $customers[$i % 6].($i < 6 ? '' : ' '.(intdiv($i, 6) + 1));
            $customer = $workspace->insert('customers', [
                'name' => $name, 'type' => $i % 9 === 8 ? 'residential' : 'commercial',
                'email' => 'account-'.($i + 1).'@example.invalid',
                'notes' => $i === 2 ? '请在服务前联系现场负责人。' : null,
            ]);
            for ($j = 0; $j < ($i < 15 ? 2 : 1); $j++) {
                $site = $workspace->insert('sites', [
                    'customer_id' => $customer, 'name' => $j === 0 ? 'Main site' : 'Annex',
                    'address' => 'Sample Lot '.($i + 1).'-'.($j + 1).', '.$towns[$i % 5].', Malaysia',
                ]);
                $locations[] = ['id' => $site, 'customer' => $customer, 'name' => $name];
            }
        }

        $assets = [];
        $types = ['Split unit', 'Distribution board', 'Water pump', 'Network switch', 'Air handling unit', 'Workstation', 'Extraction fan', 'Access controller'];
        for ($i = 0; $i < 80; $i++) {
            $site = $locations[$i % 45]['id'];
            $type = $types[$i % 8];
            $assets[$site][] = $workspace->insert('equipment', [
                'site_id' => $site, 'name' => $type.' '.($i + 1), 'category' => $type,
                'serial' => 'SYN-'.str_pad((string) ($i + 1), 5, '0', STR_PAD_LEFT),
                'manufacturer' => 'Example Systems', 'model' => 'Series '.($i % 4 + 1),
                'installed_on' => now()->subYears(2)->toDateString(),
                'warranty_until' => now()->addMonths($i % 12 + 1)->toDateString(),
                'qr_token' => (string) Str::uuid(),
            ]);
        }

        $today = now($workspace->timezone)->startOfDay();
        for ($i = 0; $i < 124; $i++) {
            $location = $locations[$i % 45];
            $site = $location['id'];
            $service = $services[$i % 6];
            $past = $i < 100;
            $status = $past ? 'completed' : ['assigned', 'scheduled', 'in_progress', 'draft', 'cancelled', 'on_hold'][$i % 6];
            $scheduled = $today->copy()->addDays($past ? $i - 100 : intdiv($i - 100, 5))->addHours(8 + $i % 8)->utc();
            $checklist = JobWorkflow::checklist($service);
            $job = $workspace->insert('jobs', [
                'customer_id' => $location['customer'], 'site_id' => $site,
                'number' => 'WO-'.str_pad((string) ($i + 1), 5, '0', STR_PAD_LEFT),
                'title' => [
                    'HVAC' => 'Quarterly air-conditioning service', 'Electrical' => 'Distribution board inspection',
                    'Plumbing' => 'Water line and pump inspection', 'IT' => 'Network equipment maintenance',
                    'Cleaning' => 'Scheduled site cleaning', 'Inspection' => 'Site condition assessment',
                ][$service],
                'service' => $service, 'status' => $status, 'priority' => $i % 7 === 0 ? 'high' : 'normal',
                'scheduled_at' => $status === 'draft' ? null : $scheduled,
                'scheduled_until' => $status === 'draft' ? null : $scheduled->copy()->addHour(),
                'started_at' => in_array($status, ['completed', 'in_progress', 'on_hold'], true) ? $scheduled : null,
                'completed_at' => $past ? $scheduled->copy()->addMinutes(45) : null,
                'completion_notes' => $past ? 'Work completed and condition recorded.' : null,
                'checklist' => json_encode($checklist, JSON_THROW_ON_ERROR),
                'answers' => json_encode($past ? array_keys($checklist) : [], JSON_THROW_ON_ERROR),
            ]);
            if (in_array($status, ['assigned', 'in_progress', 'on_hold', 'completed'], true)) {
                DB::table('job_assignments')->insert(['workspace_id' => $workspace->id, 'job_id' => $job, 'technician_id' => $technicians[$i % 5]]);
            }
            if (! in_array($service, ['Cleaning', 'Plumbing'], true)) {
                DB::table('job_equipment')->insert(['workspace_id' => $workspace->id, 'job_id' => $job, 'site_id' => $site, 'equipment_id' => $assets[$site][0]]);
            }
            $workspace->insert('job_events', ['job_id' => $job, 'actor' => 'seed-v1', 'status' => $status, 'created_at' => $scheduled]);
        }

        for ($i = 0; $i < 17; $i++) {
            $site = $locations[$i]['id'];
            $service = $services[$i % 6];
            $workspace->insert('maintenance', [
                'site_id' => $site, 'equipment_id' => in_array($service, ['Cleaning', 'Plumbing'], true) ? null : $assets[$site][0],
                'title' => $locations[$i]['name'].' / '.$service, 'service' => $service,
                'interval_days' => ['HVAC' => 90, 'Electrical' => 365, 'Cleaning' => 7][$service] ?? 30,
                'next_due' => $today->copy()->addDays($i - 5)->toDateString(),
            ]);
        }
    }
}
