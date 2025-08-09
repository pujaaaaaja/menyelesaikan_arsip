<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Storage; // 1. TAMBAHKAN baris ini

class BeritaAcara extends Model
{
    use HasFactory;

    protected $guarded = ['id'];

    // 2. TAMBAHKAN properti $appends ini
    /**
     * The accessors to append to the model's array form.
     *
     * @var array
     */
    protected $appends = ['file_url'];

    // Relasi: Satu BeritaAcara dimiliki oleh satu Kegiatan
    public function kegiatan()
    {
        return $this->belongsTo(Kegiatan::class);
    }

    // 3. TAMBAHKAN method accessor ini
    /**
     * Get the full URL for the file.
     *
     * @return string|null
     */
    public function getFileUrlAttribute()
    {
        // Method ini akan membuat atribut 'file_url' secara dinamis
        // dengan mengambil path file dari database dan mengubahnya menjadi URL lengkap.
        if ($this->file_path) {
            return Storage::url($this->file_path);
        }
        return null;
    }
}