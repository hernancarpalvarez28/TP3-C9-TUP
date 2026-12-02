import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { esErrorDeDatoRepetido } from '../prisma/prisma-error.util.js';
import { CreateMateriaDto } from './dto/create-materia.dto.js';
import { UpdateMateriaDto } from './dto/update-materia.dto.js';

@Injectable()
export class MateriaService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createMateriaDto: CreateMateriaDto) {
    try {
      return await this.prisma.materia.create({ data: createMateriaDto });
    } catch (error) {
      if (esErrorDeDatoRepetido(error)) {
        throw new ConflictException('Ya existe una materia con ese nombre.');
      }
      throw error;
    }
  }

  findAll() {
    return this.prisma.materia.findMany({ orderBy: { nombre: 'desc' } });
  }

  // Al buscar una materia también trae los profesores que la dan (sin la contraseña).
  async findOne(id: number) {
    const materia = await this.prisma.materia.findUnique({
      where: { id },
      include: {
        profesores: { include: { user: { omit: { passwordHash: true } } } },
      },
    });

    if (!materia) {
      throw new NotFoundException(`No existe una materia con el id ${id}.`);
    }

    return materia;
  }

  async update(id: number, updateMateriaDto: UpdateMateriaDto) {
    await this.findOne(id);

    try {
      return await this.prisma.materia.update({
        where: { id },
        data: updateMateriaDto,
      });
    } catch (error) {
      if (esErrorDeDatoRepetido(error)) {
        throw new ConflictException('Ya existe una materia con ese nombre.');
      }
      throw error;
    }
  }

  async remove(id: number) {
    const materia = await this.findOne(id);

    // No se puede borrar una materia que tiene profesores: quedarían sin materia.
    if (materia.profesores.length > 0) {
      throw new ConflictException(
        'No se puede borrar la materia porque tiene profesores.',
      );
    }

    return this.prisma.materia.delete({ where: { id } });
  }
}
