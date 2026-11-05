<?php

namespace App\Http\Controllers\Account;

use App\Http\Controllers\Controller;
use App\Http\Requests\Account\RecommenderEmailsRequest;
use App\Services\AlumniVerificationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

/**
 * The applicant's side: email check, submission, adding/replacing recommenders.
 */
class AlumniVerificationController extends Controller
{
    public function __construct(private AlumniVerificationService $verification) {}

    /**
     * Rate limited (`alumni-email-check`).
     */
    public function checkEmail(Request $request): JsonResponse
    {
        $data = $request->validate(['email' => ['required', 'string', 'max:255']]);

        return response()->json($this->verification->checkEmail($request->user(), $data['email']));
    }

    public function store(RecommenderEmailsRequest $request): RedirectResponse
    {
        $this->verification->submit($request->user(), $request->emails());

        return back()->with('success', 'Permintaan rekomendasi terkirim. Beri tahu alumni yang Anda pilih agar login ke website IKAPNL.');
    }

    public function addRecommenders(RecommenderEmailsRequest $request): RedirectResponse
    {
        $this->verification->addRecommenders($request->user(), $request->emails());

        return back()->with('success', 'Perekomendasi berhasil ditambahkan.');
    }
}
