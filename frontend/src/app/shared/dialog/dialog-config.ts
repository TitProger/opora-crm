import { MatDialogConfig } from '@angular/material/dialog';

export const DialogSize = {
  small: { width: '452px', maxWidth: '452px' },
  medium: { width: '520px', maxWidth: '520px' },
  large: { width: '760px', maxWidth: '760px' },
} as const;

export type DialogSizeKey = keyof typeof DialogSize;

export function dialogConfig(
  size: DialogSizeKey,
  config: Partial<MatDialogConfig> = {},
): MatDialogConfig {
  return {
    ...DialogSize[size],
    autoFocus: false,
    ...config,
  };
}
