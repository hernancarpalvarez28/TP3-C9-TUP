import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { MateriaService } from './materia.service.js';
import { CreateMateriaDto } from './dto/create-materia.dto.js';
import { UpdateMateriaDto } from './dto/update-materia.dto.js';

// Convierte el :id de la URL en número. Si no es un número, responde 400 con este mensaje.
const idPipe = new ParseIntPipe({
  exceptionFactory: () =>
    new BadRequestException('El id tiene que ser un número entero.'),
});

@Controller('materia')
export class MateriaController {
  constructor(private readonly materiaService: MateriaService) {}

  @Post()
  create(@Body() createMateriaDto: CreateMateriaDto) {
    return this.materiaService.create(createMateriaDto);
  }

  @Get()
  findAll() {
    return this.materiaService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', idPipe) id: number) {
    return this.materiaService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', idPipe) id: number,
    @Body() updateMateriaDto: UpdateMateriaDto,
  ) {
    return this.materiaService.update(id, updateMateriaDto);
  }

  @Delete(':id')
  remove(@Param('id', idPipe) id: number) {
    return this.materiaService.remove(id);
  }
}
