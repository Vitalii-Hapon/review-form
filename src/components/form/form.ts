import { ChangeDetectionStrategy, Component, DestroyRef, inject, input, InputSignal, OnInit } from '@angular/core';
import { FormFieldConfig } from '../../models/form-field-config';
import {
  AbstractControl,
  AsyncValidatorFn,
  FormControl,
  FormGroup, ReactiveFormsModule,
  ValidationErrors,
  Validators
} from '@angular/forms';
import { map, Observable, of, timer } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RatingComponent } from '../rating/rating';
import { MatCard } from '@angular/material/card';
import { MatError, MatFormField } from '@angular/material/form-field';
import { MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { MatCheckbox } from '@angular/material/checkbox';
import { MatButton } from '@angular/material/button';

@Component({
  selector: 'app-form',
  imports: [ReactiveFormsModule, RatingComponent, MatCard, MatFormField, MatLabel, MatError, MatInput, MatCheckbox, MatButton],
  templateUrl: './form.html',
  styleUrl: './form.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class FormComponent implements OnInit {
  private destroyRef = inject(DestroyRef);
  private VALID_TYPES: ReadonlySet<string> = new Set(['text', 'checkbox', 'custom-rating']);
  public formConfig: InputSignal<FormFieldConfig[]> = input.required();
  public form: FormGroup | null = null;

  public ngOnInit(): void {
    if (this.formConfig()) {
      const configs = this.formConfig().filter(config => this.VALID_TYPES.has(config.type));
      this.form = this.buildFormGroup(configs);
      this.setupCrossFieldValidation();
    }
  }

  public buildFormGroup(config: FormFieldConfig[]): FormGroup {
    const controls: Record<string, FormControl> = {};

    for (const field of config) {
      const asyncValidators = field.id === 'name' ? [this.asyncNameValidator()] : [];
      const validators = field.required ? [Validators.required] : [];

      controls[field.id] = new FormControl('', {
        validators,
        asyncValidators,
      });
    }

    return new FormGroup(controls);
  }

  public onSubmit(): void {
    this.form!.markAllAsTouched();
    if (this.form!.valid) {
      console.log(this.form!.value);
      this.form!.reset();
    }
  }

  private asyncNameValidator(): AsyncValidatorFn {
    return (control: AbstractControl): Observable<ValidationErrors | null> => {
      const value = control.value as string;

      if (!value || !value.trim()) {
        return of(null);
      }

      return timer(1000).pipe(
        map(() => value === 'test' ? { nameTaken: 'Ця назва вже зайнята' } : null)
      );
    };
  }

  private setupCrossFieldValidation(): void {
    if (this.form === null) {
      return;
    }
    const isAnonymousControl = this.form.get('isAnonymous');
    const commentControl = this.form.get('comment');

    if (!isAnonymousControl || !commentControl) {
      return;
    }

    isAnonymousControl.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((isAnonymous: boolean) => {
        if (isAnonymous) {
          commentControl.clearValidators();
        } else {
          commentControl.setValidators([Validators.required]);
        }
        commentControl.updateValueAndValidity();
      });
  }
}
