import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { esErrorDeDatoRepetido } from '../prisma/prisma-error.util.js';
import { CreateAlumnoDto } from './dto/create-alumno.dto.js';
import { UpdateAlumnoDto } from './dto/update-alumno.dto.js';

// Junto con el perfil devolvemos sus materias y los datos del usuario (sin el hash de la contraseña).
const incluir = {
  user: { omit: { passwordHash: true } },
  materias: true,
} as const;

@Injectable()
export class AlumnoService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createAlumnoDto: CreateAlumnoDto) {
    await this.verificarUsuario(createAlumnoDto.userId);
    await this.verificarMaterias(createAlumnoDto.materiaIds);

    // Las materias se guardan en la tabla intermedia: "connect" une el alumno con cada materia.
    const { materiaIds = [], ...datos } = createAlumnoDto;

    try {
      return await this.prisma.alumno.create({
        data: {
          ...datos,
          materias: {
            connect: materiaIds.map((materiaId) => ({ id: materiaId })),
          },
        },
        include: incluir,
      });
    } catch (error) {
      if (esErrorDeDatoRepetido(error)) {
        throw new ConflictException(
          'Este usuario ya tiene un perfil de alumno.',
        );
      }
      throw error;
    }
  }

  findAll() {
    return this.prisma.alumno.findMany({
      include: incluir,
      orderBy: { id: 'asc' },
    });
  }

  async findOne(id: number) {
    const perfil = await this.prisma.alumno.findUnique({
      where: { id },
      include: incluir,
    });

    if (!perfil) {
      throw new NotFoundException(
        `No existe un perfil de alumno con el id ${id}.`,
      );
    }

    return perfil;
  }

  async update(id: number, updateAlumnoDto: UpdateAlumnoDto) {
    await this.findOne(id);
    await this.verificarMaterias(updateAlumnoDto.materiaIds);

    const { materiaIds, ...datos } = updateAlumnoDto;

    return this.prisma.alumno.update({
      where: { id },
      data: {
        ...datos,
        // Si mandan materias nuevas, "set" reemplaza las que tenía.
        materias: materiaIds
          ? { set: materiaIds.map((materiaId) => ({ id: materiaId })) }
          : undefined,
      },
      include: incluir,
    });
  }

  async remove(id: number) {
    await this.findOne(id);

    return this.prisma.alumno.delete({ where: { id }, include: incluir });
  }

  private async verificarUsuario(userId: number) {
    const usuario = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { rol: true, alumno: { select: { id: true } } },
    });

    if (!usuario) {
      throw new NotFoundException(`No existe un usuario con el id ${userId}.`);
    }

    if (usuario.rol !== 'alumno') {
      throw new BadRequestException(
        'Este usuario no tiene rol alumno, así que no puede tener perfil de alumno.',
      );
    }

    if (usuario.alumno) {
      throw new ConflictException('Este usuario ya tiene un perfil de alumno.');
    }
  }

  // Todas las materias que manda el alumno tienen que existir.
  private async verificarMaterias(materiaIds?: number[]) {
    if (!materiaIds || materiaIds.length === 0) return;

    const encontradas = await this.prisma.materia.count({
      where: { id: { in: materiaIds } },
    });

    if (encontradas !== new Set(materiaIds).size) {
      throw new NotFoundException(
        'Alguna de las materias que mandaste no existe.',
      );
    }
  }
}
