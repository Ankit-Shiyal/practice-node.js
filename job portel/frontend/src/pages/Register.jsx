import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import { useNavigate, Link } from "react-router-dom";
import { Container, Card, Row, Col, Alert, Button } from "react-bootstrap";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const navigate = useNavigate();
  const { handleRegister } = useAuth();

  const schema = Yup.object({
    name: Yup.string().min(2).required("Required"),
    email: Yup.string().email("Invalid email").required("Required"),
    password: Yup.string().min(6, "Min 6 characters").required("Required"),
    role: Yup.string().oneOf(["candidate", "recruiter", "admin"]).required(),
    companyName: Yup.string().when("role", {
      is: "recruiter",
      then: (s) => s.required("Required for recruiter"),
    }),
    adminSecret: Yup.string().when("role", {
      is: "admin",
      then: (s) => s.required("Required for admin"),
    }),
  });

  const onSubmit = async (values, { setSubmitting, setStatus }) => {
    try {
      const fd = new FormData();
      Object.entries(values).forEach(([k, v]) => {
        if (v !== "" && v !== null) fd.append(k, v);
      });
      await handleRegister(fd);
      alert("Registration successful");
      navigate("/login");
    } catch (err) {
      setStatus(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Container className="py-5">
      <Card className="mx-auto shadow-sm" style={{ maxWidth: 560 }}>
        <Card.Body className="p-4">
          <h3 className="text-center mb-3">Register</h3>
          <Formik
            initialValues={{
              name: "",
              email: "",
              password: "",
              phone: "",
              role: "candidate",
              companyName: "",
              adminSecret: "",
              ProfilePic: null,
            }}
            validationSchema={schema}
            onSubmit={onSubmit}
          >
            {({ values, isSubmitting, setFieldValue, status }) => (
              <Form>
                {status && <Alert variant="danger">{status}</Alert>}
                <Row className="g-3">
                  <Col md={12}>
                    <label className="form-label">Role</label>
                    <Field as="select" name="role" className="form-select">
                      <option value="candidate">Candidate</option>
                      <option value="recruiter">Recruiter</option>
                      <option value="admin">Admin</option>
                    </Field>
                  </Col>
                  <Col md={6}>
                    <label className="form-label">Name</label>
                    <Field name="name" className="form-control" />
                    <ErrorMessage name="name" component="div" className="text-danger small" />
                  </Col>
                  <Col md={6}>
                    <label className="form-label">Email</label>
                    <Field name="email" type="email" className="form-control" />
                    <ErrorMessage name="email" component="div" className="text-danger small" />
                  </Col>
                  <Col md={6}>
                    <label className="form-label">Password</label>
                    <Field name="password" type="password" className="form-control" />
                    <ErrorMessage name="password" component="div" className="text-danger small" />
                  </Col>
                  <Col md={6}>
                    <label className="form-label">Phone (10 digits)</label>
                    <Field name="phone" className="form-control" />
                  </Col>
                  {values.role === "recruiter" && (
                    <Col md={12}>
                      <label className="form-label">Company Name</label>
                      <Field name="companyName" className="form-control" />
                      <ErrorMessage name="companyName" component="div" className="text-danger small" />
                    </Col>
                  )}
                  {values.role === "admin" && (
                    <Col md={12}>
                      <label className="form-label">Admin Secret Key</label>
                      <Field name="adminSecret" type="password" className="form-control" />
                      <ErrorMessage name="adminSecret" component="div" className="text-danger small" />
                    </Col>
                  )}
                  <Col md={12}>
                    <label className="form-label">Profile Picture (Optional)</label>
                    <input type="file" accept="image/*" className="form-control" onChange={(e) => setFieldValue("ProfilePic", e.target.files[0])} />
                  </Col>
                </Row>
                <Button type="submit" className="w-100 mt-3" disabled={isSubmitting}>
                  {isSubmitting ? "Registering..." : "Register"}
                </Button>
                <p className="text-center small mt-3 mb-0">
                  Already have an account? <Link to="/login">Login</Link>
                </p>
              </Form>
            )}
          </Formik>
        </Card.Body>
      </Card>
    </Container>
  );
}
