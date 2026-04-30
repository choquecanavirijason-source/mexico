<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\ConstanciaPdfController;

// Rutas de autenticación
Route::post('login', [AuthController::class, 'login']);
Route::post('register', [AuthController::class, 'register']);

// Endpoint público para ver estudiantes registrados
Route::get('public/estudiantes', [\App\Http\Controllers\PublicEstudianteController::class, 'index']);

/** PDF constancia (fondo public/background-pdf.png) */
Route::get('public/constancia-pdf', ConstanciaPdfController::class);

// Rutas protegidas por autenticación
Route::middleware('auth:sanctum')->group(function () {
    Route::get('user', [AuthController::class, 'user']);
    Route::post('logout', [AuthController::class, 'logout']);
    Route::apiResource('users', UserController::class);
    Route::apiResource('estudiantes', \App\Http\Controllers\EstudianteController::class);
});
