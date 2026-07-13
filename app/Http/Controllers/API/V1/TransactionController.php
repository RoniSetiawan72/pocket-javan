<?php

namespace App\Http\Controllers\API\V1;

use App\Http\Controllers\Controller;
use App\Models\Pocket;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class TransactionController extends Controller
{
    public function topUp(Request $request)
    {
        $request->validate([
            'amount'    => 'required|numeric|min:10000'
        ]);

        DB::transaction(function () use ($request) {
            $user = User::where('id', Auth::id())->lockForUpdate()->first();
            $user->increment('balance', $request->amount);

            $user->transactions()->create([
                'type'      => 'topup',
                'amount'    => $request->amount,
                'description'   => 'Top up your main account balance via instant payment.'
            ]);
        });

        return response()->json([
            'status'    => 'Success',
            'message'   => 'Top-up successful.'
        ]);
    }

    public function depositToPocket(Request $request)
    {
        $request->validate([
            'pocket_id' => 'required|exists:pockets,id',
            'amount'    => 'required|numeric|min:10000'
        ]);

        DB::transaction(function () use ($request) {
            $user = User::where('id', Auth::id())->lockForUpdate()->first();
            $pocket = Pocket::where('id', $request->pocket_id)->where('user_id', $user->id)->lockForUpdate()->firstOrFail();

            if ($user->balance < $request->amount) {
                abort(422, 'Insufficient balance in the main account.');
            }

            $user->decrement('balance', $request->amount);
            $pocket->increment('balance', $request->amount);

            $user->transactions()->create([
                'type' => 'pocket_deposit',
                'amount' => $request->amount,
                'description' => "Funds allocated to the pocket: {$pocket->name}",
            ]);
        });

        return response()->json([
            'status'    => 'Success',
            'message'   => 'Successfully added funds to the pocket.'
        ]);
    }

    public function transferBetweenPockets(Request $request)
    {
        $request->validate([
            'from_pocket_id' => 'required|exists:pockets,id',
            'to_pocket_id' => 'required|exists:pockets,id|different:from_pocket_id',
            'amount' => 'required|numeric|min:10000',
        ]);

        DB::transaction(function () use ($request) {
            $fromPocket = Pocket::where('id', $request->from_pocket_id)->where('user_id', Auth::id())->lockForUpdate()->firstOrFail();
            $toPocket = Pocket::where('id', $request->to_pocket_id)->where('user_id', Auth::id())->lockForUpdate()->firstOrFail();

            if ($fromPocket->balance < $request->amount) {
                abort(422, "Insufficient balance in pocket {$fromPocket->name}");
            }

            $fromPocket->decrement('balance', $request->amount);
            $toPocket->increment('balance', $request->amount);

            Auth::user()->transactions()->create([
                'type' => 'pocket_transfer',
                'amount' => $request->amount,
                'description' => "Transfer balance from pocket {$fromPocket->name} to {$toPocket->name}",
            ]);
        });

        return response()->json([
            'status'    => 'Success',
            'message'   => 'Inter-pocket transfer successfully implemented.'
        ]);
    }

    public function transferToExternal(Request $request)
    {
        $request->validate([
            'target_account'    => 'required|string|max:20',
            'amount'            => 'required|numeric|min:10000'
        ]);

        DB::transaction(function () use ($request) {
            $user = User::where('id', Auth::id())->lockForUpdate()->first();

            if ($user->balance < $request->amount) {
                abort(422, 'The Main Account balance is insufficient to perform an external transfer.');
            }

            $user->decrement('balance', $request->amount);

            $targetUser = User::where('account_number', $request->target_account)->lockForUpdate()->first();

            if ($targetUser) {
                $targetUser->increment('balance', $request->amount);

                $targetUser->transactions()->create([
                    'type' => 'transfer_in',
                    'amount' => $request->amount,
                    'description' => "Receiving a transfer from {$user->name} ({$user->account_number})",
                ]);
            }

            $user->transactions()->create([
                'type' => 'transfer_out',
                'amount' => $request->amount,
                'description' => "Transfer out to the destination account: {$request->target_account}",
            ]);
        });

        return response()->json([
            'status'    => 'Success',
            'message'   => 'The external transfer process has been completed.'
        ]);
    }
}
