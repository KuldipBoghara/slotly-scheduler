import { Button } from 'corbel';
import { Form, Formik } from 'formik';
import toast from 'react-hot-toast';
import { Link, useLocation } from 'react-router';
import { TextField } from '@/components/form/FormFields';
import { AuthLayout } from '@/components/layouts/AuthLayout';
import { getErrorMessage } from '@/lib/errors';
import { useRegisterMutation } from '../authApi';
import { registerSchema } from '../validation';

const initialValues = { name: '', email: '', password: '', confirmPassword: '' };

export default function RegisterPage() {
  const [register] = useRegisterMutation();
  const location = useLocation();

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Share your availability and let others book time with you."
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" state={location.state} className="font-medium text-primary hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      <Formik
        initialValues={initialValues}
        validationSchema={registerSchema}
        onSubmit={async (values) => {
          const { name, email, password } = registerSchema.cast(values);
          try {
            const session = await register({ name, email, password }).unwrap();
            toast.success(`Welcome, ${session.user.name}!`);
          } catch (error) {
            toast.error(getErrorMessage(error));
          }
        }}
      >
        {({ isSubmitting }) => (
          <Form noValidate className="space-y-4">
            <TextField name="name" label="Full name" autoComplete="name" placeholder="Jane Doe" required />
            <TextField name="email" type="email" label="Email" autoComplete="email" placeholder="you@example.com" required />
            <TextField
              name="password"
              type="password"
              label="Password"
              autoComplete="new-password"
              hint="At least 8 characters, with a letter and a number."
              required
            />
            <TextField name="confirmPassword" type="password" label="Confirm password" autoComplete="new-password" required />
            <Button type="submit" fullWidth size="lg" loading={isSubmitting}>
              Create account
            </Button>
          </Form>
        )}
      </Formik>
    </AuthLayout>
  );
}
