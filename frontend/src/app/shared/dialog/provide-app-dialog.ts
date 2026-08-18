import { EnvironmentProviders, makeEnvironmentProviders } from '@angular/core';
import { AppDialogService } from './app-dialog.service';

export function provideAppDialog(): EnvironmentProviders {
  return makeEnvironmentProviders([AppDialogService]);
}
