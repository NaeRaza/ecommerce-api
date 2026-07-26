import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';
import { JwtGuard } from 'src/auth/jwt.guard';
import { UpdateProductDto } from './dto/update-product.dto';
import { ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { RolesGuard } from 'src/auth/roles.guard';
import { Roles } from 'src/auth/roles.decorator';
import { Role } from 'generated/prisma/enums';
import { QueryProductDto } from './dto/query-product.dto';
import { FileInterceptor } from '@nestjs/platform-express';
import { multerConfig } from './multer.config';

@ApiBearerAuth()
@UseGuards(JwtGuard, RolesGuard)
@Controller('products')
export class ProductsController {
  // Étape 1 — Injecte le ProductsService dans le constructor
  constructor(private readonly productsService: ProductsService) {}
  // Étape 2 — GET /products : retourne tous les produits

  @ApiQuery({ name: 'page', required: false, type: 'number' })
  @ApiQuery({ name: 'limit', required: false, type: 'number' })
  @ApiQuery({ name: 'search', required: false, type: 'string' })
  @ApiQuery({ name: 'minPrice', required: false, type: 'number' })
  @ApiQuery({ name: 'maxPrice', required: false, type: 'number' })
  @ApiQuery({ name: 'categoryId', required: false, type: 'string' })
  @Get()
  findAll(@Query() query: QueryProductDto) {
    return this.productsService.findAll(query);
  }
  // Étape 3 — GET /products/:id : retourne un produit par son id
  @Get(':id')
  findOne(@Param('id') id: number) {
    return this.productsService.findOne(Number(id));
  }
  // Étape 4 — POST /products : crée un produit

  @Roles(Role.ADMIN)
  @Post()
  create(@Body() { name, price, categoryId }: CreateProductDto) {
    return this.productsService.create(name, price, categoryId);
  }
  // Étape 5 — PATCH /products/:id : modifier un produit

  @Roles(Role.ADMIN)
  @Patch(':id')
  update(@Body() { name, price }: UpdateProductDto, @Param('id') id: number) {
    return this.productsService.update(Number(id), name, price);
  }
  // Étape 6 — DELETE /products/:id : supprime un produit

  @Roles(Role.ADMIN)
  @Delete(':id')
  remove(@Param('id') id: number) {
    return this.productsService.remove(Number(id));
  }

  @Post(':id/image')
  @UseInterceptors(FileInterceptor('image', multerConfig))
  uploadImage(
    @Param('id', ParseIntPipe) id: number,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return this.productsService.uploadImage(id, file.filename);
  }
}
