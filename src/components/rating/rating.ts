import { Component, forwardRef } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { MatRadioButton, MatRadioGroup } from '@angular/material/radio';

@Component({
  selector: 'app-rating',
  templateUrl: './rating.html',
  styleUrl: './rating.scss',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => RatingComponent),
      multi: true,
    },
  ],
  imports: [
    MatRadioGroup,
    MatRadioButton
  ]
})
export class RatingComponent implements ControlValueAccessor {
  selectedValue: number | null = null;
  disabled = false;

  private onChange: (value: number | null) => void = () => {};
  private onTouched: () => void = () => {};

  writeValue(value: unknown): void {
    if (value === null) {
      this.selectedValue = null;
      return;
    }
    if (typeof value === 'number' && value >= 1 && value <= 5) {
      this.selectedValue = value;
    } else {
      this.selectedValue = null;
    }
  }

  registerOnChange(fn: (value: number | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }

  onRatingSelect(value: number): void {
    if (this.disabled) {
      return;
    }
    this.selectedValue = value;
    this.onChange(value);
  }

  onBlur(): void {
    this.onTouched();
  }
}
