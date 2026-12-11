import { DatePicker, Input, TimePicker, type DatePickerProps, type InputProps, type TimePickerProps } from 'corbel';
import { useField } from 'formik';

/**
 * corbel inputs bound to Formik by `name`. Errors show once the field is
 * touched (or after a submit attempt, which touches every field).
 */

type TextFieldProps = Omit<InputProps, 'name' | 'value' | 'onChange' | 'onBlur' | 'error'> & { name: string };

export function TextField({ name, ...props }: TextFieldProps) {
  const [field, meta] = useField<string>(name);
  return <Input id={name} {...field} {...props} error={meta.touched ? meta.error : undefined} />;
}

type DateFieldProps = Omit<DatePickerProps, 'name' | 'value' | 'onChange' | 'onBlur' | 'error'> & { name: string };

export function DateField({ name, ...props }: DateFieldProps) {
  const [field, meta, helpers] = useField<string>(name);
  return (
    <DatePicker
      id={name}
      name={name}
      value={field.value}
      onChange={(value) => void helpers.setValue(value)}
      onBlur={() => void helpers.setTouched(true)}
      error={meta.touched ? meta.error : undefined}
      {...props}
    />
  );
}

type TimeFieldProps = Omit<TimePickerProps, 'name' | 'value' | 'onChange' | 'error'> & { name: string };

export function TimeField({ name, ...props }: TimeFieldProps) {
  const [field, meta, helpers] = useField<string>(name);
  return (
    <TimePicker
      id={name}
      name={name}
      value={field.value}
      // The picker has no blur event, so a pick counts as a touch.
      onChange={(value) => void helpers.setValue(value).then(() => helpers.setTouched(true, false))}
      error={meta.touched ? meta.error : undefined}
      {...props}
    />
  );
}
