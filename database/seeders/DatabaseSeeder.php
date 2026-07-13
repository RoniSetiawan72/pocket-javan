<?php

namespace Database\Seeders;

use App\Models\Pocket;
use App\Models\Transaction;
use App\Models\User;
// use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $testUser = User::create([
            'name' => 'Roni Setiawan',
            'email' => 'roni@email.com',
            'password' => Hash::make('password123'),
            'balance' => 5000000.00,
        ]);

        Pocket::create([
            'user_id' => $testUser->id,
            'name' => 'Tabungan',
            'balance' => 1000000.00,
        ]);

        Pocket::create([
            'user_id' => $testUser->id,
            'name' => 'Kuliah',
            'balance' => 2500000.00,
        ]);

        Pocket::create([
            'user_id' => $testUser->id,
            'name' => 'Daily',
            'balance' => 350000.00,
        ]);

        Transaction::factory()->count(5)->create([
            'user_id' => $testUser->id
        ]);


        User::factory()->count(10)->create()->each(function ($user) {
            Pocket::factory()->count(rand(1, 3))->create([
                'user_id' => $user->id
            ]);

            Transaction::factory()->count(3)->create([
                'user_id' => $user->id
            ]);
        });
    }
}
