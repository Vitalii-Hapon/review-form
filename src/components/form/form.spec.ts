import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { FormComponent } from './form';
import { FormFieldConfig } from '../../models/form-field-config';

describe('FormComponent', () => {
  let component: FormComponent;
  let fixture: ComponentFixture<FormComponent>;

  const mockConfig: FormFieldConfig[] = [
    { id: 'name', type: 'text', label: 'Назва', required: true },
    { id: 'comment', type: 'text', label: 'Коментар', required: true },
    { id: 'isAnonymous', type: 'checkbox', label: 'Анонімно', required: false },
    { id: 'rating', type: 'custom-rating', label: 'Рейтинг', required: true },
  ];

  function createComponent(config: FormFieldConfig[] = mockConfig) {
    fixture = TestBed.createComponent(FormComponent);
    fixture.componentRef.setInput('formConfig', config);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FormComponent, ReactiveFormsModule],
      providers: [provideNoopAnimations()],
    }).compileComponents();
  });

  describe('with valid config', () => {
    beforeEach(() => createComponent());

    it('should create', () => {
      expect(component).toBeTruthy();
    });

    it('should build a FormGroup from config', () => {
      expect(component.form).toBeTruthy();
      expect(component.form!.contains('name')).toBeTrue();
      expect(component.form!.contains('comment')).toBeTrue();
      expect(component.form!.contains('isAnonymous')).toBeTrue();
      expect(component.form!.contains('rating')).toBeTrue();
    });

    it('should apply required validator to required fields', () => {
      const nameControl = component.form!.get('name');
      nameControl!.setValue('');
      nameControl!.markAsTouched();
      expect(nameControl!.hasError('required')).toBeTrue();
    });

    it('should not apply required validator to non-required fields', () => {
      const checkboxControl = component.form!.get('isAnonymous');
      checkboxControl!.setValue('');
      checkboxControl!.markAsTouched();
      expect(checkboxControl!.hasError('required')).toBeFalse();
    });
  });

  describe('buildFormGroup', () => {
    beforeEach(() => createComponent());

    it('should create controls for each field', () => {
      const config: FormFieldConfig[] = [
        { id: 'field1', type: 'text', label: 'Field 1', required: false },
        { id: 'field2', type: 'checkbox', label: 'Field 2', required: false },
      ];
      const group = component.buildFormGroup(config);
      expect(group.contains('field1')).toBeTrue();
      expect(group.contains('field2')).toBeTrue();
    });

    it('should add async validator only to name field', () => {
      const config: FormFieldConfig[] = [
        { id: 'name', type: 'text', label: 'Name', required: false },
        { id: 'other', type: 'text', label: 'Other', required: false },
      ];
      const group = component.buildFormGroup(config);

      const nameControl = group.get('name');
      const otherControl = group.get('other');

      expect(nameControl!.asyncValidator).toBeTruthy();
      expect(otherControl!.asyncValidator).toBeNull();
    });
  });

  describe('asyncNameValidator', () => {
    beforeEach(() => createComponent());

    it('should return nameTaken error for value "test"', fakeAsync(() => {
      const nameControl = component.form!.get('name')!;
      nameControl.setValue('test');
      tick(1000);
      expect(nameControl.hasError('nameTaken')).toBeTrue();
    }));

    it('should return null for other values', fakeAsync(() => {
      const nameControl = component.form!.get('name')!;
      nameControl.setValue('valid name');
      tick(1000);
      expect(nameControl.hasError('nameTaken')).toBeFalse();
    }));

    it('should return null for empty value', fakeAsync(() => {
      const nameControl = component.form!.get('name')!;
      nameControl.setValue('');
      tick(1000);
      expect(nameControl.hasError('nameTaken')).toBeFalse();
    }));

    it('should return null for whitespace-only value', fakeAsync(() => {
      const nameControl = component.form!.get('name')!;
      nameControl.setValue('   ');
      tick(1000);
      expect(nameControl.hasError('nameTaken')).toBeFalse();
    }));
  });

  describe('onSubmit', () => {
    beforeEach(() => createComponent());

    it('should mark all controls as touched', () => {
      component.onSubmit();
      Object.keys(component.form!.controls).forEach((key) => {
        expect(component.form!.get(key)!.touched).toBeTrue();
      });
    });

    it('should log and reset form when valid', fakeAsync(() => {
      spyOn(console, 'log');

      component.form!.get('name')!.setValue('Hotel');
      component.form!.get('comment')!.setValue('Great');
      component.form!.get('isAnonymous')!.setValue(false);
      component.form!.get('rating')!.setValue(5);
      tick(1000); // wait for async validator

      component.onSubmit();

      expect(console.log).toHaveBeenCalledWith(
        jasmine.objectContaining({
          name: 'Hotel',
          comment: 'Great',
          isAnonymous: false,
          rating: 5,
        })
      );
      expect(component.form!.get('name')!.value).toBeNull();
    }));

    it('should not reset form when invalid', () => {
      component.form!.get('name')!.setValue('');
      component.onSubmit();
      // form should still have the empty value (not reset)
      expect(component.form!.get('name')!.value).toBe('');
    });
  });

  describe('cross-field validation', () => {
    beforeEach(() => createComponent());

    it('should remove required validator from comment when isAnonymous is checked', () => {
      const commentControl = component.form!.get('comment')!;
      const isAnonymousControl = component.form!.get('isAnonymous')!;

      // comment starts as required
      commentControl.setValue('');
      commentControl.updateValueAndValidity();
      expect(commentControl.hasError('required')).toBeTrue();

      // check anonymous
      isAnonymousControl.setValue(true);

      commentControl.setValue('');
      commentControl.updateValueAndValidity();
      expect(commentControl.hasError('required')).toBeFalse();
    });

    it('should re-add required validator to comment when isAnonymous is unchecked', () => {
      const commentControl = component.form!.get('comment')!;
      const isAnonymousControl = component.form!.get('isAnonymous')!;

      isAnonymousControl.setValue(true);
      isAnonymousControl.setValue(false);

      commentControl.setValue('');
      commentControl.updateValueAndValidity();
      expect(commentControl.hasError('required')).toBeTrue();
    });
  });

  describe('type filtering', () => {
    it('should filter out unsupported field types', () => {
      const configWithInvalid: FormFieldConfig[] = [
        { id: 'name', type: 'text', label: 'Name', required: true },
        { id: 'unknown', type: 'unknown' as any, label: 'Unknown', required: false },
      ];

      createComponent(configWithInvalid);

      expect(component.form!.contains('name')).toBeTrue();
      expect(component.form!.contains('unknown')).toBeFalse();
    });
  });

  describe('without cross-field controls', () => {
    it('should not error when isAnonymous or comment fields are missing', () => {
      const simpleConfig: FormFieldConfig[] = [
        { id: 'name', type: 'text', label: 'Name', required: true },
      ];

      expect(() => createComponent(simpleConfig)).not.toThrow();
      expect(component.form).toBeTruthy();
    });
  });
});
