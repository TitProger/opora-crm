import { BadRequestAppException } from '../../common/exceptions/bad-request.exception';
import { AppErrors } from '../errors';

export const NAME_MIN = 2;
export const NAME_MAX = 255;
export const SOURCE_MAX = 255;
export const COMMENT_MAX = 2000;
export const PHONE_LOCAL_LENGTH = 10;

const NAME_PATTERN = /^[A-Za-zА-Яа-яЁё]+(?:[ '\-][A-Za-zА-Яа-яЁё]+)*$/;
const PHONE_STRICT = /^\+?\d+$/;

export function stripPhoneFormatting(raw: string): string {
    const trimmed = raw.trim();
    const plus = trimmed.startsWith('+') ? '+' : '';

    return `${plus}${trimmed.replace(/\D/g, '')}`;
}

function toRuPhoneDigits(raw: string): string | null {
    let digits = raw.replace(/\D/g, '');

    if (digits.startsWith('8') && digits.length === PHONE_LOCAL_LENGTH + 1) {
        digits = `7${digits.slice(1)}`;
    }

    if (digits.length === PHONE_LOCAL_LENGTH) {
        digits = `7${digits}`;
    }

    if (digits.length === PHONE_LOCAL_LENGTH + 1 && digits.startsWith('7')) {
        return digits;
    }

    return null;
}

export function parseLeadName(raw: string | undefined): string {
    const name = (raw ?? '').trim().replace(/\s+/g, ' ');

    if (!name) {
        throw new BadRequestAppException(AppErrors.lead.nameRequired.message, {
            code: AppErrors.lead.nameRequired.code,
        });
    }

    if (name.length < NAME_MIN || name.length > NAME_MAX || !NAME_PATTERN.test(name)) {
        throw new BadRequestAppException(AppErrors.lead.invalidName.message, {
            code: AppErrors.lead.invalidName.code,
        });
    }

    return name;
}

export function parseLeadPhone(raw: string | undefined): string {
    const trimmed = (raw ?? '').trim();

    if (!trimmed) {
        throw new BadRequestAppException(AppErrors.lead.phoneRequired.message, {
            code: AppErrors.lead.phoneRequired.code,
        });
    }

    if (!PHONE_STRICT.test(trimmed)) {
        throw new BadRequestAppException(AppErrors.lead.invalidPhone.message, {
            code: AppErrors.lead.invalidPhone.code,
        });
    }

    const digits = toRuPhoneDigits(trimmed);

    if (!digits) {
        throw new BadRequestAppException(AppErrors.lead.invalidPhone.message, {
            code: AppErrors.lead.invalidPhone.code,
        });
    }

    return `+${digits}`;
}

export function parseLeadSource(raw: string | undefined): string {
    const source = (raw ?? '').trim();

    if (!source) {
        throw new BadRequestAppException(AppErrors.lead.sourceRequired.message, {
            code: AppErrors.lead.sourceRequired.code,
        });
    }

    if (source.length > SOURCE_MAX) {
        throw new BadRequestAppException(AppErrors.lead.invalidSource.message, {
            code: AppErrors.lead.invalidSource.code,
        });
    }

    return source;
}

export function parseLeadComment(raw: string | null | undefined): string | null {
    if (raw === undefined || raw === null) {
        return null;
    }

    const comment = raw.trim();

    if (!comment) {
        return null;
    }

    if (comment.length > COMMENT_MAX) {
        throw new BadRequestAppException(AppErrors.lead.invalidComment.message, {
            code: AppErrors.lead.invalidComment.code,
        });
    }

    return comment;
}
