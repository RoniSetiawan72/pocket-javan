<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Pocket extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'name',
        'balance'
    ];

    protected function casts()
    {
        return [
            'balance'   => 'decimal:2'
        ];
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
