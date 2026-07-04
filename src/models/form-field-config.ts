export interface FormFieldConfig {
  id: string;
  type: 'text' | 'checkbox' | 'custom-rating';
  label: string;
  required: boolean;
}
