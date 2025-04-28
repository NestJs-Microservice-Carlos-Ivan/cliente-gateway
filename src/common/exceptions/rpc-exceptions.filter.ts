import { Catch, RpcExceptionFilter, ArgumentsHost } from '@nestjs/common';
import { Observable, throwError } from 'rxjs';
import { RpcException } from '@nestjs/microservices';
import { Response } from 'express';
@Catch(RpcException)
export class RpcCustomExceptionFilter
  implements RpcExceptionFilter<RpcException>
{
  catch(exception: RpcException, host: ArgumentsHost): Observable<any> {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const rcpError = exception.getError();

    if (
      typeof rcpError === 'object' &&
      'statusCode' in rcpError &&
      'message' in rcpError
    ) {
      const status = isNaN(Number(rcpError.statusCode))
        ? 400
        : Number(rcpError.statusCode);
      response.status(status).json(rcpError);
      return throwError(() => exception.getError());
    }
    response.status(400).json({
      statusCode: 400,
      message: rcpError,
    });

    return throwError(() => exception.getError());
  }
}
