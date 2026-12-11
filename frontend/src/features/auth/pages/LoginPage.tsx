import { Button } from 'corbel';
import { Form, Formik } from 'formik';
import toast from 'react-hot-toast';
import { Link, useLocation } from 'react-router';
import { TextField } from '@/components/form/FormFields';
import { AuthLayout } from '@/components/layouts/AuthLayout';
import { getErrorMessage } from '@/lib/errors';
import { useLoginMutation } from '../authApi';
import { loginSchema } from '../validation';

const initialValues = { email: '', password: '' };

export default function LoginPage() {
  const [login] = useLoginMutation();
  const location = useLocation();

  return (
    <AuthLayout
      title="Sign in"
      subtitle="Manage your availability and booking links."
      footer={
        <>
          New here?{' '}
          <Link to="/register" state={location.state} className="font-medium text-primary hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      <Formik
        initialValues={initialValues}
        validationSchema={loginSchema}
        onSubmit={async (values) => {
          try {
            const session = await login(loginSchema.cast(values)).unwrap();
            toast.success(`Welcome back, ${session.user.name}!`);
            // GuestRoute redirects once the session is stored.
          } catch (error) {
            toast.error(getErrorMessage(error));
          }
        }}
      >
        {({ isSubmitting }) => (
          <Form noValidate className="space-y-4">
            <TextField name="email" type="email" label="Email" autoComplete="email" placeholder="you@example.com" required />
            <TextField name="password" type="password" label="Password" autoComplete="current-password" required />
            <Button type="submit" fullWidth size="lg" loading={isSubmitting}>
              Sign in
            </Button>
          </Form>
        )}
      </Formik>
    </AuthLayout>
  );
}
