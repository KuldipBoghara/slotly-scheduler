import { Button } from 'corbel';
import { Form, Formik } from 'formik';
import { CalendarCheck } from 'lucide-react';
import { TextField } from '@/components/form/FormFields';
import { formatTimeRange } from '@/lib/date';
import type { TimeSlot, VisitorDetails } from '../types';
import { visitorDetailsSchema } from '../validation';

interface BookingFormProps {
  /** The chosen slot; the form can't be submitted without one. */
  slot: TimeSlot | undefined;
  /** Resolves true when the booking succeeded, so the form can be cleared. */
  onBook: (details: VisitorDetails) => Promise<boolean>;
}

const initialValues: VisitorDetails = { name: '', phone: '' };

/** Visitor's contact details + the Book button. (Name and phone are beyond the brief — see README.) */
export function BookingForm({ slot, onBook }: BookingFormProps) {
  return (
    <Formik
      initialValues={initialValues}
      validationSchema={visitorDetailsSchema}
      onSubmit={async (values, { resetForm }) => {
        if (await onBook(visitorDetailsSchema.cast(values))) resetForm();
      }}
    >
      {({ isSubmitting }) => (
        <Form noValidate className="mt-6 space-y-4 border-t border-border-default pt-6">
          <TextField name="name" label="Your name" autoComplete="name" placeholder="Jane Doe" required />
          <TextField
            name="phone"
            type="tel"
            label="Phone number"
            autoComplete="tel"
            placeholder="+91 98765 43210"
            required
          />
          <Button
            type="submit"
            fullWidth
            size="lg"
            disabled={!slot}
            loading={isSubmitting}
            startIcon={<CalendarCheck size={18} />}
          >
            {slot ? `Book ${formatTimeRange(slot.startAt, slot.endAt)}` : 'Select a time to book'}
          </Button>
        </Form>
      )}
    </Formik>
  );
}
