<?php

use App\Http\Controllers\API\V1\Auth\AuthController;
use App\Http\Controllers\API\V1\PocketController;
use App\Http\Controllers\API\V1\TransactionController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);

    Route::middleware('auth:sanctum')->group(function () {
        Route::get('/me', [AuthController::class, 'me']);
        Route::post('/logout', [AuthController::class, 'logout']);

        Route::get('/pockets', [PocketController::class, 'index']);
        Route::post('/pockets', [PocketController::class, 'store']);
        Route::delete('/pockets/{pocket}', [PocketController::class, 'destroy']);

        Route::post('/transactions/topup', [TransactionController::class, 'topUp']);
        Route::post('/transactions/pocket-deposit', [TransactionController::class, 'depositToPocket']);
        Route::post('/transactions/pocket-transfer', [TransactionController::class, 'transferBetweenPockets']);
        Route::post('/transactions/transfer-external', [TransactionController::class, 'transferToExternal']);
    });
});
