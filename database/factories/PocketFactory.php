<?php

namespace Database\Factories;

use App\Models\Pocket;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Pocket>
 */
class PocketFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $pockets = ['Tabungan', 'Kuliah', 'Daily', 'Liburan', 'Dana Darurat'];

        return [
            'user_id'   => User::factory(),
            'name'      => $this->faker->randomElement($pockets),
            'balance'   => $this->faker->randomFloat(2, 50000, 2000000),
        ];
    }
}
