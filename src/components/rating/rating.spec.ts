import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { RatingComponent } from './rating';

@Component({
  template: `<app-rating [formControl]="control"></app-rating>`,
  imports: [ReactiveFormsModule, RatingComponent],
})
class TestHostComponent {
  control = new FormControl<number | null>(null);
}

describe('RatingComponent', () => {
  let fixture: ComponentFixture<TestHostComponent>;
  let host: TestHostComponent;
  let ratingComponent: RatingComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestHostComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(TestHostComponent);
    host = fixture.componentInstance;
    fixture.detectChanges();
    ratingComponent = fixture.debugElement.children[0].componentInstance;
  });

  it('should create', () => {
    expect(ratingComponent).toBeTruthy();
  });

  describe('writeValue', () => {
    it('should set selectedValue to null when null is passed', () => {
      ratingComponent.writeValue(null);
      expect(ratingComponent.selectedValue).toBeNull();
    });

    it('should set selectedValue for valid numbers 1-5', () => {
      for (let i = 1; i <= 5; i++) {
        ratingComponent.writeValue(i);
        expect(ratingComponent.selectedValue).toBe(i);
      }
    });

    it('should reset to null for numbers outside 1-5 range', () => {
      ratingComponent.writeValue(0);
      expect(ratingComponent.selectedValue).toBeNull();

      ratingComponent.writeValue(6);
      expect(ratingComponent.selectedValue).toBeNull();

      ratingComponent.writeValue(-1);
      expect(ratingComponent.selectedValue).toBeNull();
    });

    it('should reset to null for non-number values', () => {
      ratingComponent.writeValue('3');
      expect(ratingComponent.selectedValue).toBeNull();

      ratingComponent.writeValue(undefined);
      expect(ratingComponent.selectedValue).toBeNull();

      ratingComponent.writeValue({});
      expect(ratingComponent.selectedValue).toBeNull();
    });
  });

  describe('registerOnChange', () => {
    it('should register the onChange callback', () => {
      const fn = jasmine.createSpy('onChange');
      ratingComponent.registerOnChange(fn);
      ratingComponent.onRatingSelect(3);
      expect(fn).toHaveBeenCalledWith(3);
    });
  });

  describe('registerOnTouched', () => {
    it('should register the onTouched callback', () => {
      const fn = jasmine.createSpy('onTouched');
      ratingComponent.registerOnTouched(fn);
      ratingComponent.onBlur();
      expect(fn).toHaveBeenCalled();
    });
  });

  describe('setDisabledState', () => {
    it('should set disabled to true', () => {
      ratingComponent.setDisabledState(true);
      expect(ratingComponent.disabled).toBeTrue();
    });

    it('should set disabled to false', () => {
      ratingComponent.setDisabledState(true);
      ratingComponent.setDisabledState(false);
      expect(ratingComponent.disabled).toBeFalse();
    });
  });

  describe('onRatingSelect', () => {
    it('should update selectedValue and call onChange', () => {
      const fn = jasmine.createSpy('onChange');
      ratingComponent.registerOnChange(fn);

      ratingComponent.onRatingSelect(4);

      expect(ratingComponent.selectedValue).toBe(4);
      expect(fn).toHaveBeenCalledWith(4);
    });

    it('should not update value when disabled', () => {
      const fn = jasmine.createSpy('onChange');
      ratingComponent.registerOnChange(fn);
      ratingComponent.setDisabledState(true);

      ratingComponent.onRatingSelect(3);

      expect(ratingComponent.selectedValue).toBeNull();
      expect(fn).not.toHaveBeenCalled();
    });
  });

  describe('onBlur', () => {
    it('should call onTouched', () => {
      const fn = jasmine.createSpy('onTouched');
      ratingComponent.registerOnTouched(fn);

      ratingComponent.onBlur();

      expect(fn).toHaveBeenCalled();
    });
  });

  describe('integration with FormControl', () => {
    it('should reflect FormControl value changes', () => {
      host.control.setValue(3);
      fixture.detectChanges();
      expect(ratingComponent.selectedValue).toBe(3);
    });

    it('should update FormControl when rating is selected', () => {
      ratingComponent.onRatingSelect(5);
      expect(host.control.value).toBe(5);
    });

    it('should disable component when FormControl is disabled', () => {
      host.control.disable();
      fixture.detectChanges();
      expect(ratingComponent.disabled).toBeTrue();
    });

    it('should enable component when FormControl is enabled', () => {
      host.control.disable();
      fixture.detectChanges();
      host.control.enable();
      fixture.detectChanges();
      expect(ratingComponent.disabled).toBeFalse();
    });

    it('should respect required validator', () => {
      host.control.setValidators(Validators.required);
      host.control.updateValueAndValidity();
      expect(host.control.valid).toBeFalse();

      ratingComponent.onRatingSelect(2);
      expect(host.control.valid).toBeTrue();
    });

    it('should reset selectedValue when FormControl is reset', () => {
      host.control.setValue(4);
      fixture.detectChanges();
      expect(ratingComponent.selectedValue).toBe(4);

      host.control.reset();
      fixture.detectChanges();
      expect(ratingComponent.selectedValue).toBeNull();
    });
  });
});
