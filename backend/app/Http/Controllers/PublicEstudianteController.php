<?php

namespace App\Http\Controllers;

use App\Models\Estudiante;
use App\Http\Resources\EstudianteResource;
use Illuminate\Http\Request;

class PublicEstudianteController extends Controller
{
    public function index(Request $request)
    {
        $query = Estudiante::query()->forListingRequest($request);

        return EstudianteResource::collection($query->paginate(10));
    }
}
