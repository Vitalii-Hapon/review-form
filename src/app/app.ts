import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal, WritableSignal } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { FormFieldConfig } from '../models/form-field-config';
import { HttpClient } from '@angular/common/http';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormComponent } from '../components/form/form';

@Component({
  selector: 'app-root',
  imports: [
    MatButton,
    FormComponent
  ],
  templateUrl: './app.html',
  styleUrl: './app.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class App {
  private http = inject(HttpClient);
  private destroyRef = inject(DestroyRef);
  public formConfig: WritableSignal<FormFieldConfig[] | null> = signal(null);
  public inProcess = signal(false);

  protected getFormConfig() {
    this.inProcess.set(true);
    this.http.get<FormFieldConfig[]>('config/form-config.json')
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(res => {
      this.inProcess.set(false);
      this.formConfig.set(res);
    })
  }
}
