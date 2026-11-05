<?php

namespace App\Http\Controllers\Admin;

use App\Enums\ImagePreset;
use App\Http\Controllers\Controller;
use App\Services\ImageUploadService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * Images inserted from the rich text editor.
 */
class UploadController extends Controller
{
    public function storeImage(Request $request, ImageUploadService $images): JsonResponse
    {
        $request->validate([
            'image' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:4096'],
        ], attributes: ['image' => __('admin.editor.image')]);

        $path = $images->store($request->file('image'), ImagePreset::EditorImage);
        [$width, $height] = $images->size($path);

        return response()->json(['url' => $images->url($path), 'width' => $width, 'height' => $height]);
    }
}
