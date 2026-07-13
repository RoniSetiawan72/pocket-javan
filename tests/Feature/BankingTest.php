<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\Pocket;
use App\Models\Transaction;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class BankingTest extends TestCase
{
    use RefreshDatabase;

    protected User $user;

    protected function setUp(): void
    {
        parent::setUp();

        $this->user = User::factory()->create([
            'balance' => 1000000.00,
        ]);
    }

    /**
     * ==========================================
     * TESTING CRUD POCKET
     * ==========================================
     */

    public function test_nasabah_dapat_melihat_daftar_pocket_miliknya(): void
    {
        Pocket::factory()->count(2)->create(['user_id' => $this->user->id]);

        $response = $this->actingAs($this->user)
            ->getJson('/api/v1/pockets');

        $response->assertStatus(200)
            ->assertJsonCount(2, 'data');
    }

    public function test_nasabah_dapat_membuat_pocket_baru(): void
    {
        $payload = ['name' => 'Dana Kuliah'];

        $response = $this->actingAs($this->user)
            ->postJson('/api/v1/pockets', $payload);

        $response->assertStatus(201)
            ->assertJsonPath('data.name', 'Dana Kuliah');

        $this->assertDatabaseHas('pockets', [
            'user_id' => $this->user->id,
            'name' => 'Dana Kuliah',
            'balance' => 0
        ]);
    }

    public function test_nasabah_dapat_menghapus_pocket_dan_saldonya_kembali_ke_rekening_utama(): void
    {
        $pocket = Pocket::factory()->create([
            'user_id' => $this->user->id,
            'name' => 'Daily',
            'balance' => 200000.00
        ]);

        $response = $this->actingAs($this->user)
            ->deleteJson("/api/v1/pockets/{$pocket->id}");

        $response->assertStatus(200);

        $this->assertDatabaseMissing('pockets', ['id' => $pocket->id]);

        $this->assertEquals(1200000.00, $this->user->fresh()->balance);
    }

    /**
     * ==========================================
     * TESTING CORE LOGIC & TRANSAKSI
     * ==========================================
     */

    public function test_nasabah_dapat_melakukan_top_up_saldo(): void
    {
        $payload = ['amount' => 500000];

        $response = $this->actingAs($this->user)
            ->postJson('/api/v1/transactions/topup', $payload);

        $response->assertStatus(200);

        $this->assertEquals(1500000.00, $this->user->fresh()->balance);

        $this->assertDatabaseHas('transactions', [
            'user_id' => $this->user->id,
            'type' => 'topup',
            'amount' => 500000
        ]);
    }

    public function test_nasabah_dapat_mengalokasikan_saldo_utama_ke_dalam_pocket(): void
    {
        $this->withoutExceptionHandling();
        $pocket = Pocket::factory()->create(['user_id' => $this->user->id, 'balance' => 0]);
        $payload = [
            'pocket_id' => $pocket->id,
            'amount' => 300000
        ];

        $response = $this->actingAs($this->user)
            ->postJson('/api/v1/transactions/pocket-deposit', $payload);

        $response->assertStatus(200);

        $this->assertEquals(700000.00, $this->user->fresh()->balance);

        $this->assertEquals(300000.00, $pocket->fresh()->balance);
    }

    public function test_nasabah_gagal_memasukkan_saldo_ke_pocket_jika_saldo_utama_tidak_cukup(): void
    {
        $pocket = Pocket::factory()->create(['user_id' => $this->user->id, 'balance' => 0]);
        $payload = [
            'pocket_id' => $pocket->id,
            'amount' => 2000000
        ];

        $response = $this->actingAs($this->user)
                        ->postJson('/api/v1/transactions/pocket-deposit', $payload);

        $response->assertStatus(422);
    }
    public function test_nasabah_dapat_melakukan_transfer_sesama_pocket(): void
    {
        $pocketA = Pocket::factory()->create(['user_id' => $this->user->id, 'balance' => 500000]);
        $pocketB = Pocket::factory()->create(['user_id' => $this->user->id, 'balance' => 100000]);

        $payload = [
            'from_pocket_id' => $pocketA->id,
            'to_pocket_id' => $pocketB->id,
            'amount' => 200000
        ];

        $response = $this->actingAs($this->user)
            ->postJson('/api/v1/transactions/pocket-transfer', $payload);

        $response->assertStatus(200);

        $this->assertEquals(300000.00, $pocketA->fresh()->balance);
        $this->assertEquals(300000.00, $pocketB->fresh()->balance);
    }

    public function test_nasabah_dapat_mentransfer_dana_ke_nasabah_lain(): void
    {
        $this->withoutExceptionHandling();
        $targetUser = User::factory()->create(['balance' => 0]);

        $payload = [
            'target_account' => $targetUser->account_number,
            'amount' => 400000
        ];

        $response = $this->actingAs($this->user)
            ->postJson('/api/v1/transactions/transfer-external', $payload);

        $response->assertStatus(200);

        $this->assertEquals(600000.00, $this->user->fresh()->balance);

        $this->assertEquals(400000.00, $targetUser->fresh()->balance);
    }
}
