<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;

class Estudiante extends Model
{
    /** @use HasFactory<\Database\Factories\EstudianteFactory> */
    use HasFactory;

    protected $fillable = [
        'cedula',
        'nombre',
        'primerApellido',
        'segundoApellido',
        'curp',
        'genero',
        'institucion',
        'profesion',
        'entidad',
        'anioRegistro',
        'seccion',
    ];

    public function scopeForListingRequest(Builder $query, Request $request): Builder
    {
        if ($request->filled('seccion')) {
            $query->where('seccion', $request->input('seccion'));
        }

        if ($request->filled('search')) {
            $search = $request->input('search');
            $query->where(function (Builder $q) use ($search) {
                $q->where('nombre', 'like', "%{$search}%")
                    ->orWhere('primerApellido', 'like', "%{$search}%")
                    ->orWhere('segundoApellido', 'like', "%{$search}%")
                    ->orWhere('cedula', 'like', "%{$search}%")
                    ->orWhere('curp', 'like', "%{$search}%")
                    ->orWhere('profesion', 'like', "%{$search}%")
                    ->orWhere('institucion', 'like', "%{$search}%")
                    ->orWhere('entidad', 'like', "%{$search}%")
                    ->orWhere('anioRegistro', 'like', "%{$search}%")
                    ->orWhere('seccion', 'like', "%{$search}%");
            });
        }

        foreach (['nombre', 'primerApellido', 'segundoApellido', 'curp'] as $field) {
            if ($request->filled($field)) {
                $value = $request->input($field);
                $query->where($field, 'like', "%{$value}%");
            }
        }

        return $query;
    }
}
