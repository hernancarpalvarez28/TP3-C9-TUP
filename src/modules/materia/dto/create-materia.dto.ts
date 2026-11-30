import { 
  IsNotEmpty, 
  IsOptional, 
  IsString, 
  MaxLength 
} from 'class-validator';

export class CreateMateriaDto {
  @IsString({ message: 'El nombre tiene que ser un texto' })
  @IsNotEmpty({ message: 'El nombre de la materia es obligatorio' })
  @MaxLength(80, { message: 'El nombre puede tener como máximo 80 caracteres' })
  nombre: string;

  @IsOptional()
  @IsString({ message: 'La descripción tiene que ser un texto' })
  @MaxLength(500, {
    message: 'La descripción puede tener como máximo 500 caracteres',
  })
  descripcion?: string;
}
