<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\StudyProgram;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class StudyProgramController extends Controller
{
    /**
     * Active study programs, optionally for one major.
     */
    public function index(Request $request): JsonResponse
    {
        $request->validate(['major_id' => ['nullable', 'integer']]);

        $programs = StudyProgram::query()
            ->active()
            ->when($request->integer('major_id'), fn ($q, int $id) => $q->where('major_id', $id))
            ->orderBy('name')
            ->get(['id', 'name', 'level']);

        return response()->json($programs->map(fn (StudyProgram $p) => [
            'id' => $p->id,
            'name' => $p->name,
            'level' => $p->level->value,
        ]));
    }
}
