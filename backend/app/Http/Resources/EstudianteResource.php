<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class EstudianteResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'cedula' => $this->cedula,
            'nombre' => $this->nombre,
            'primerApellido' => $this->primerApellido,
            'segundoApellido' => $this->segundoApellido,
            'curp' => $this->curp,
            'genero' => $this->genero,
            'institucion' => $this->institucion,
            'profesion' => $this->profesion,
            'entidad' => $this->entidad,
            'anioRegistro' => $this->anioRegistro,
            'seccion' => $this->seccion,
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
