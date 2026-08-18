import { ArgumentsHost, Catch, ExceptionFilter, HttpException } from '@nestjs/common';
import { HttpAdapterHost } from '@nestjs/core';

import { createApiResponse, ApiStatuses } from '../common/api-response';
import { AppException } from '../../../common/exceptions/common/app.exception';
import { InternalServerAppException } from '../../../common/exceptions/internal-server.exception';

@Catch()
export class ApiExceptionFilter implements ExceptionFilter {
    constructor(private readonly httpAdapterHost: HttpAdapterHost) {}

    catch(exception: unknown, host: ArgumentsHost): void {
        const { httpAdapter } = this.httpAdapterHost;
        const ctx = host.switchToHttp();
        const request = ctx.getRequest();
        const { httpStatus, message, error } = this.normalizeException(exception);

        const body = createApiResponse(ApiStatuses.Error, null, message, {
            requestId: request?.id ?? request?.headers?.['x-request-id'],
            error,
        });

        httpAdapter.reply(ctx.getResponse(), body, httpStatus);
    }

    private normalizeException(exception: unknown): { httpStatus: number; message: string; error: Error } {
        if (exception instanceof AppException) {
            return this.formatAppException(exception);
        }

        if (exception instanceof HttpException) {
            const response = exception.getResponse();
            const httpStatus = exception.getStatus();
            const message = this.extractMessage(response, exception.message);
            const error = new Error(message);
            error.name = exception.name;
            (error as { code?: number }).code = httpStatus;

            return { httpStatus, message, error };
        }

        if (exception instanceof Error) {
            return this.formatAppException(
                new InternalServerAppException('Внутренняя ошибка сервера', {
                    details: exception.message,
                }),
            );
        }

        return this.formatAppException(new InternalServerAppException('Внутренняя ошибка сервера'));
    }

    private extractMessage(response: unknown, fallback: string): string {
        if (typeof response === 'string') {
            return response;
        }

        if (typeof response === 'object' && response) {
            const maybeMessage = (response as Record<string, unknown>).message;

            if (Array.isArray(maybeMessage)) {
                return maybeMessage.join(', ');
            }

            if (typeof maybeMessage === 'string') {
                return maybeMessage;
            }
        }

        return fallback;
    }

    private formatAppException(exception: AppException) {
        const error = new Error(exception.message);
        error.name = exception.name;
        (error as { code?: string | number }).code = exception.context?.code ?? exception.status;
        (error as { context?: unknown }).context = exception.context?.details;

        return { httpStatus: exception.status, message: exception.message, error };
    }
}
