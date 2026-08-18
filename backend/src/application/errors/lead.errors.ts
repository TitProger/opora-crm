import { appError } from './types';

export const LeadErrors = {
    notFound: appError('LEAD_NOT_FOUND', 'Заявка не найдена'),
    nameRequired: appError('LEAD_NAME_REQUIRED', 'Имя обязательно'),
    invalidName: appError(
        'LEAD_INVALID_NAME',
        'Имя: 2–255 символов, только буквы, пробел и дефис. Цифры нельзя',
    ),
    phoneRequired: appError('LEAD_PHONE_REQUIRED', 'Телефон обязателен'),
    invalidPhone: appError(
        'LEAD_INVALID_PHONE',
        'Телефон: +7 и ровно 10 цифр, например +79001234567',
    ),
    sourceRequired: appError('LEAD_SOURCE_REQUIRED', 'Источник обязателен'),
    invalidSource: appError('LEAD_INVALID_SOURCE', 'Источник не длиннее 255 символов'),
    invalidComment: appError('LEAD_INVALID_COMMENT', 'Комментарий не длиннее 2000 символов'),
    invalidStatus: appError('LEAD_INVALID_STATUS', 'Некорректный статус заявки'),
    emptyFilter: appError('EMPTY_FILTER', 'Фильтр не может быть пустым'),
    unknownCrmProvider: appError('CRM_PROVIDER_UNKNOWN', 'Неизвестная CRM-система'),
    invalidCrmPayload: appError('CRM_PAYLOAD_INVALID', 'Некорректное тело запроса CRM'),
};
