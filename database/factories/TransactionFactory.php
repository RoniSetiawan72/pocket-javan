<?php

namespace Database\Factories;

use App\Models\Transaction;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Transaction>
 */
class TransactionFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $types = ['topup', 'transfer_out', 'transfer_id', 'pocket_deposit'];

        return [
            'user_id'   => User::factory(),
            'type'      => $this->faker->randomElement($types),
            'amount'    => $this->faker->randomFloat(2, 10000, 5000000),
            'description'   => $this->faker->sentence(4),
            'created_at'    => $this->faker->dateTimeBetween('-1 month', 'now')
        ];
    }
}
