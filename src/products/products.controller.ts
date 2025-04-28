import {
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ClientProxy, RpcException } from '@nestjs/microservices';
import { catchError, firstValueFrom } from 'rxjs';
import { PaginationDto } from 'src/common';
import { PRODUCTS_SERVICE } from 'src/config';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';

@Controller('products')
export class ProductsController {
  constructor(
    @Inject(PRODUCTS_SERVICE) private readonly productsClient: ClientProxy,
  ) {}
  @Post()
  createProduct(@Body() createProductDto: CreateProductDto) {
    return this.productsClient.send('create-product', createProductDto);
  }
  @Get()
  getAllProducts(@Query() paginationDto: PaginationDto) {
    return this.productsClient.send('get-all-products', paginationDto);
  }
  @Get(':id')
  async getProduct(@Param('id') id: string) {
    try {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      const product: any = await firstValueFrom(
        this.productsClient.send('get-product', { id }),
      );
      // eslint-disable-next-line @typescript-eslint/no-unsafe-return
      return product;
    } catch (error) {
      throw new RpcException(error);
    }
  }
  @Patch(':id')
  updateProduct(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateProductDto: UpdateProductDto,
  ) {
    return this.productsClient
      .send('update-product', {
        id,
        ...updateProductDto,
      })
      .pipe(
        catchError((error) => {
          throw new RpcException(error);
        }),
      );
  }
  @Delete(':id')
  deleteProduct(@Param('id') id: string) {
    return this.productsClient.send('delete-product', { id });
  }
}
