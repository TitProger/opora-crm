import { Injectable, Type } from '@angular/core';
import { MatDialog, MatDialogConfig, MatDialogRef } from '@angular/material/dialog';
import { dialogConfig, DialogSizeKey } from './dialog-config';

@Injectable({ providedIn: 'root' })
export class AppDialogService {
  constructor(private readonly dialog: MatDialog) {}

  open<T, D = unknown, R = unknown>(
    component: Type<T>,
    size: DialogSizeKey,
    config: Partial<MatDialogConfig<D>> = {},
  ): MatDialogRef<T, R> {
    return this.dialog.open(component, dialogConfig(size, config));
  }
}
