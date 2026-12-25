<?php

namespace App\Http\Controllers;

use App\Domain\Core\ResolveWorkspace;
use App\Domain\Core\WorkspaceContext;
use App\Domain\Service\JobWorkflow;
use BaconQrCode\Renderer\Image\SvgImageBackEnd;
use BaconQrCode\Renderer\ImageRenderer;
use BaconQrCode\Renderer\RendererStyle\RendererStyle;
use BaconQrCode\Writer;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\Response;

final class CatalogueController
{
    public const RESOURCES = ['customers', 'sites', 'equipment', 'maintenance'];

    public function save(Request $request, string $resource, ?string $id = null): RedirectResponse
    {
        $workspace = ResolveWorkspace::from($request);
        $workspace->assertManager();
        abort_unless(in_array($resource, self::RESOURCES, true), 404);

        $values = $request->validate(match ($resource) {
            'customers' => ['name' => 'required|string|max:120', 'type' => 'required|in:commercial,residential',
                'email' => 'nullable|email:rfc|max:255', 'phone' => 'nullable|string|max:40', 'notes' => 'nullable|string|max:2000'],
            'sites' => ['name' => 'required|string|max:120', 'customer_id' => 'required|uuid', 'address' => 'required|string|max:700'],
            'equipment' => ['name' => 'required|string|max:120', 'site_id' => 'required|uuid', 'category' => 'required|string|max:80',
                'serial' => 'nullable|string|max:120', 'manufacturer' => 'nullable|string|max:120', 'model' => 'nullable|string|max:120',
                'installed_on' => 'nullable|date_format:Y-m-d', 'warranty_until' => 'nullable|date_format:Y-m-d|after_or_equal:installed_on'],
            'maintenance' => ['title' => 'required|string|max:120', 'site_id' => 'required|uuid', 'equipment_id' => 'nullable|uuid',
                'service' => 'required|string|max:80', 'interval_days' => 'required|integer|between:1,3650', 'next_due' => 'required|date_format:Y-m-d'],
        });

        if (isset($values['customer_id'])) {
            $this->requireActive($workspace, 'customers', $values['customer_id']);
        }
        if (isset($values['site_id'])) {
            $site = $this->requireActive($workspace, 'sites', $values['site_id']);
            $this->requireActive($workspace, 'customers', $site->customer_id);
        }
        if (isset($values['equipment_id'])) {
            app(JobWorkflow::class)->validateEquipment($workspace, $values['site_id'], [$values['equipment_id']]);
        }

        if ($id) {
            $original = $this->requireActive($workspace, $resource, $id);
            foreach (['site_id', 'customer_id'] as $field) {
                abort_if(isset($values[$field]) && $original->{$field} !== $values[$field], 409, __('service.transfer_disabled'));
            }
            $workspace->records($resource)->where('id', $id)->update($values + ['updated_at' => now()]);
        } else {
            $workspace->quota($resource);
            if ($resource === 'equipment') {
                $values['qr_token'] = (string) Str::uuid();
            }
            $id = $workspace->insert($resource, $values);
        }
        $workspace->audit("$resource.saved", $id);

        return back()->with('notice', __('service.saved'));
    }

    public function archive(Request $request, string $resource, string $id): RedirectResponse
    {
        $workspace = ResolveWorkspace::from($request);
        $workspace->assertManager();
        abort_unless(in_array($resource, self::RESOURCES, true), 404);
        $this->requireActive($workspace, $resource, $id);
        $workspace->records($resource)->where('id', $id)->update(['archived_at' => now()]);
        $workspace->audit("$resource.archived", $id);

        return back()->with('notice', __('service.saved'));
    }

    public function qr(Request $request, string $token): Response
    {
        $workspace = ResolveWorkspace::from($request);
        abort_if($workspace->role === 'technician' || ! Str::isUuid($token), 404);
        $equipment = $workspace->records('equipment')->where('qr_token', $token)->whereNull('archived_at')->first() ?? abort(404);
        $base = $workspace->demo ? '/demo/work' : '/work';

        if ($request->query('image') === '1') {
            $writer = new Writer(new ImageRenderer(new RendererStyle(220), new SvgImageBackEnd));

            return response($writer->writeString(url($base.'/q/'.$token)), 200, [
                'Content-Type' => 'image/svg+xml', 'X-Content-Type-Options' => 'nosniff',
                'Content-Security-Policy' => "default-src 'none'; style-src 'unsafe-inline'",
            ]);
        }

        return redirect($base.'/equipment?record='.$equipment->id);
    }

    public function rotate(Request $request, string $id): RedirectResponse
    {
        $workspace = ResolveWorkspace::from($request);
        $workspace->assertManager();
        $this->requireActive($workspace, 'equipment', $id);
        $workspace->records('equipment')->where('id', $id)->update(['qr_token' => (string) Str::uuid()]);
        $workspace->audit('equipment.qr.rotated', $id);

        return back()->with('notice', __('service.saved'));
    }

    private function requireActive(WorkspaceContext $workspace, string $table, string $id): \stdClass
    {
        $record = $workspace->find($table, $id);
        abort_if($record->archived_at, 409, __('service.archived_reference'));

        return $record;
    }
}
