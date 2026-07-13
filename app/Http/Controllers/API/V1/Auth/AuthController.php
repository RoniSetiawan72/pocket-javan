<?php

namespace App\Http\Controllers\API\V1\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public function register(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'name'     => 'required|string|max:255',
            'email'    => 'required|string|email|max:255|unique:users',
            'password' => 'required|string|min:8|confirmed',
            'account_number' => 'nullable|string|numeric|unique:users,account_number',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status'  => 'error',
                'message' => 'Error validation',
                'errors'  => $validator->errors()
            ], 422);
        }

        $accountNumber = $request->account_number;

        if (empty($accountNumber)) {
            do {
                $accountNumber = rand(1000000000, 9999999999);
            } while (User::where('account_number', $accountNumber)->exists());
        }

        $user = User::create([
            'name'           => $request->name,
            'email'          => $request->email,
            'password'       => Hash::make($request->password),
            'account_number' => $accountNumber,
            'balance'        => 0,
        ]);

        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'message'      => 'Registration Success',
            'access_token' => $token,
            'token_type'   => 'Bearer',
            'user'         => [
                'id'             => $user->id,
                'name'           => $user->name,
                'email'          => $user->email,
                'account_number' => $user->account_number,
                'balance'        => $user->balance
            ]
        ], 201);
    }

    public function login(Request $request)
    {
        $request->validate([
            'email'     => 'required|email',
            'password'  =>  'required|string'
        ]);

        $user = User::where('email', $request->email)->first();

        if (!$user || ! Hash::check($request->password, $user->password)) {
            throw ValidationException::withMessages([
                'email' => 'The credentials you entered are incorrect.'
            ]);
        }

        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'message'   => 'Success',
            'access_token'  => $token,
            'token_type'    => 'Bearer',
            'user'  => [
                'id'    => $user->id,
                'name'  => $user->name,
                'email' => $user->email,
            ]
        ]);
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'message'   => 'Logout successful. Token deleted.'
        ]);
    }

    public function me(Request $request)
    {
        $user = $request->user();

        return response()->json([
            'message' => 'Success',
            'user'    => [
                'id'             => $user->id,
                'name'           => $user->name,
                'email'          => $user->email,
                'account_number' => $user->account_number,
                'balance'        => $user->balance
            ]
        ]);
    }
}
