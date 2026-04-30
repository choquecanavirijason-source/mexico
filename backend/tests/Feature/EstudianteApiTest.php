<?php

namespace Tests\Feature;

use App\Models\Estudiante;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class EstudianteApiTest extends TestCase
{
    use RefreshDatabase;

    protected function authenticate()
    {
        $user = User::factory()->create();
        $token = $user->createToken('test')->plainTextToken;
        return ['Authorization' => 'Bearer ' . $token];
    }

    public function test_create_estudiante()
    {
        $headers = $this->authenticate();
        $data = [
            'cedula' => '123456',
            'nombre' => 'Juan',
            'primerApellido' => 'Pérez',
            'segundoApellido' => 'López',
            'genero' => 'MASCULINO',
            'institucion' => 'Universidad X',
            'profesion' => 'Ingeniería',
            'entidad' => 'CDMX',
            'anioRegistro' => '2020',
            'seccion' => 'A',
        ];
        $response = $this->postJson('/api/estudiantes', $data, $headers);
        $response->assertStatus(201)->assertJsonFragment(['nombre' => 'Juan']);
    }

    public function test_show_estudiante()
    {
        $headers = $this->authenticate();
        $estudiante = Estudiante::factory()->create();
        $response = $this->getJson('/api/estudiantes/' . $estudiante->id, $headers);
        $response->assertStatus(200)->assertJsonFragment(['cedula' => $estudiante->cedula]);
    }

    public function test_update_estudiante()
    {
        $headers = $this->authenticate();
        $estudiante = Estudiante::factory()->create();
        $data = ['nombre' => 'NuevoNombre'];
        $response = $this->putJson('/api/estudiantes/' . $estudiante->id, $data, $headers);
        $response->assertStatus(200)->assertJsonFragment(['nombre' => 'NuevoNombre']);
    }

    public function test_delete_estudiante()
    {
        $headers = $this->authenticate();
        $estudiante = Estudiante::factory()->create();
        $response = $this->deleteJson('/api/estudiantes/' . $estudiante->id, [], $headers);
        $response->assertStatus(200)->assertJsonFragment(['message' => 'Estudiante deleted']);
    }
}
