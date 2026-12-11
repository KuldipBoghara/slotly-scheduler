import { Button, Card, CardHeader } from 'corbel';
import { Form, Formik } from 'formik';
import { Save } from 'lucide-react';
import toast from 'react-hot-toast';
import { DateField, TimeField } from '@/components/form/FormFields';
import { combineDateAndTime, todayKey } from '@/lib/date';
import { getErrorMessage } from '@/lib/errors';
import { useCreateAvailabilityMutation } from '../availabilityApi';
import type { Availability } from '../types';
import { availabilitySchema, type AvailabilityFormValues } from '../validation';

interface AvailabilityFormProps {
  onSaved: (availability: Availability) => void;
}

const initialValues: AvailabilityFormValues = { date: '', startTime: '', endTime: '' };

export function AvailabilityForm({ onSaved }: AvailabilityFormProps) {
  const [createAvailability] = useCreateAvailabilityMutation();

  return (
    <Card>
      <CardHeader title="Add availability" description="Pick a date and the hours you can be booked." />
      <Formik
        initialValues={initialValues}
        validationSchema={availabilitySchema}
        onSubmit={async (values, { resetForm }) => {
          try {
            const saved = await createAvailability({
              startAt: combineDateAndTime(values.date, values.startTime).toISOString(),
              endAt: combineDateAndTime(values.date, values.endTime).toISOString(),
            }).unwrap();

            onSaved(saved);
            toast.success('Availability saved.');
            // Keep the date so more hours can be added to the same day quickly.
            resetForm({ values: { ...initialValues, date: values.date } });
          } catch (error) {
            toast.error(getErrorMessage(error));
          }
        }}
      >
        {({ isSubmitting }) => (
          <Form noValidate className="mt-5 space-y-4">
            <DateField name="date" label="Date" min={todayKey()} required />
            <div className="grid gap-4 sm:grid-cols-2">
              <TimeField name="startTime" label="Start time" step={15} required />
              <TimeField name="endTime" label="End time" step={15} required />
            </div>
            <Button type="submit" fullWidth loading={isSubmitting} startIcon={<Save size={16} />}>
              Save
            </Button>
          </Form>
        )}
      </Formik>
    </Card>
  );
}
