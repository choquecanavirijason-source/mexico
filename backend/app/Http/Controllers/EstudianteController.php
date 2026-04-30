<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Estudiante;
use App\Http\Resources\EstudianteResource;

class EstudianteController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $query = Estudiante::query()->forListingRequest($request);

        return EstudianteResource::collection($query->paginate(10));
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $data = $request->validate([
            'cedula' => 'required|string|unique:estudiantes,cedula',
            'nombre' => 'required|string',
            'primerApellido' => 'required|string',
            'segundoApellido' => 'nullable|string',
            'curp' => 'nullable|string|max:32',
            'genero' => 'required|string',
            'institucion' => 'required|string',
            'profesion' => 'required|string',
            'entidad' => 'required|string',
            'anioRegistro' => 'required|string',
            'seccion' => 'nullable|string|max:255',
        ]);
        $data['seccion'] = $data['seccion'] ?? '';
        $estudiante = Estudiante::create($data);
        return new EstudianteResource($estudiante);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        $estudiante = Estudiante::findOrFail($id);
        return new EstudianteResource($estudiante);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        $estudiante = Estudiante::findOrFail($id);
        $data = $request->validate([
            'cedula' => 'sometimes|required|string|unique:estudiantes,cedula,' . $estudiante->id,
            'nombre' => 'sometimes|required|string',
            'primerApellido' => 'sometimes|required|string',
            'segundoApellido' => 'nullable|string',
            'curp' => 'nullable|string|max:32',
            'genero' => 'sometimes|required|string',
            'institucion' => 'sometimes|required|string',
            'profesion' => 'sometimes|required|string',
            'entidad' => 'sometimes|required|string',
            'anioRegistro' => 'sometimes|required|string',
            'seccion' => 'nullable|string|max:255',
        ]);
        $estudiante->update($data);
        return new EstudianteResource($estudiante);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        $estudiante = Estudiante::findOrFail($id);
        $estudiante->delete();
        return response()->json(['message' => 'Estudiante deleted']);
    }
}
