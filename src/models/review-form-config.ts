import { FormFieldConfig } from './form-field-config';

export const REVIEW_FORM_CONFIG: FormFieldConfig[] = [
  { id: 'name', type: 'text', label: 'Ваше ім\'я', required: true },
  { id: 'rating', type: 'custom-rating', label: 'Рейтинг', required: true },
  { id: 'comment', type: 'text', label: 'Коментар', required: true },
  { id: 'isAnonymous', type: 'checkbox', label: 'Анонімний відгук', required: false },
];
