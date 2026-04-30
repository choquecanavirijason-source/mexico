<?php

namespace Database\Factories;

use App\Models\Estudiante;
use Illuminate\Database\Eloquent\Factories\Factory;

class EstudianteFactory extends Factory
{
    protected $model = Estudiante::class;

    public function definition(): array
    {
        return [
            'cedula' => $this->faker->unique()->numerify('########'),
            'nombre' => $this->faker->firstName(),
            'primerApellido' => $this->faker->lastName(),
            'segundoApellido' => $this->faker->lastName(),
            'curp' => strtoupper($this->faker->bothify('????######????##??')),
            'genero' => $this->faker->randomElement(['MASCULINO', 'FEMENINO']),
            'institucion' => $this->faker->company(),
            'profesion' => $this->faker->jobTitle(),
            'entidad' => $this->faker->state(),
            'anioRegistro' => $this->faker->year(),
            'seccion' => $this->faker->randomElement(['A', 'B', 'C']),
        ];
    }
}
