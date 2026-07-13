<?php

namespace App\Http\Controllers\API\V1;

use App\Http\Controllers\Controller;
use App\Models\Pocket;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class PocketController extends Controller
{
    public function index()
    {
        $pockets = Auth::user()->pockets()->latest()->get();

        return response()->json([
            'status'    => 'Success',
            'data'      => $pockets
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'name'  => 'required|string|max:50'
        ]);

        $pocket = Auth::user()->pockets()->create([
            'name'  => $request->name,
            'balance'   => 0
        ]);

        return response()->json([
            'status'    => 'Success',
            'message'   => 'Successfully created Pocket',
            'data'      => $pocket
        ], 201);
    }

    public function destroy(Pocket $pocket)
    {
        if ($pocket->user_id !== Auth::id()) {
            return response()->json([
                'status'    => 'error',
                'message'   => 'You do not have access to this pocket.'
            ], 403);
        }

        DB::transaction(function () use ($pocket) {
            $user = User::where('id', Auth::id())->lockForUpdate()->first();

            if ($pocket->balance > 0) {
                $user->increment('balance', $pocket->balance);

                $user->transactions()->create([
                    'type'  => 'pocket_withdraw',
                    'amount'    => $pocket->balance,
                    'description'   => "Balance refund from pocket closure: {$pocket->name}"
                ]);
            }

            $pocket->delete();
        });

        return response()->json([
            'status'    => 'success',
            'message'   => 'The Pocket was successfully deleted, and the remaining balance has been transferred to the Main Account.'
        ]);
    }
}
