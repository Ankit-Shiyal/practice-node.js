import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import { useNavigate, Link } from "react-router-dom";
import { Container, Card, Alert, Button } from "react-bootstrap";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const navigate = useNavigate();
  const { handleLogin } = useAuth();

  const schema = Yup.object({
    email: Yup.string().email("Invalid email").required("Required"),
    password: Yup.string().required("Required"),
  });

  const onSubmit = async (values, { setSubmitting, setStatus }) => {
    try {
      const res = await handleLogin(values);
      const role = res.data?.role;
      navigate(role === "admin" ? "/admin" : role === "recruiter" ? "/my-jobs" : "/jobs");
    } catch (err) {
      setStatus(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Container className="py-5">
      <Card className="mx-auto shadow-sm" style={{ maxWidth: 420 }}>
        <Card.Body className="p-4">
          <h3 className="text-center mb-3">Login</h3>
          <Formik initialValues={{ email: "", password: "" }} validationSchema={schema} onSubmit={onSubmit}>
            {({ isSubmitting, status }) => (
              <Form>
                {status && <Alert variant="danger">{status}</Alert>}
                <div className="mb-3">
                  <label className="form-label">Email</label>
                  <Field name="email" type="email" className="form-control" />
                  <ErrorMessage name="email" component="div" className="text-danger small" />
                </div>
                <div className="mb-3">
                  <label className="form-label">Password</label>
                  <Field name="password" type="password" className="form-control" />
                  <ErrorMessage name="password" component="div" className="text-danger small" />
                </div>
                <Button type="submit" className="w-100" disabled={isSubmitting}>
                  {isSubmitting ? "Logging in..." : "Login"}
                </Button>
                <p className="text-center small mt-3 mb-0">
                  New user? <Link to="/register">Register</Link>
                </p>
              </Form>
            )}
          </Formik>
        </Card.Body>
      </Card>
    </Container>
  );
}
