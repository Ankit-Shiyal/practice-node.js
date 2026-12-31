import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import { useNavigate } from "react-router-dom";
import { Container, Card, Row, Col, Alert, Button } from "react-bootstrap";
import { addJob } from "../api/jobApi";
import { useAuth } from "../context/AuthContext";

export default function AddJob() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const schema = Yup.object({
    title: Yup.string().min(3).required("Required"),
    location: Yup.string().min(2).required("Required"),
    description: Yup.string().min(20, "Min 20 characters").required("Required"),
  });

  const onSubmit = async (values, { setSubmitting, setStatus }) => {
    try {
      const payload = {
        ...values,
        companyName: values.companyName || user?.companyName,
        skillsRequired: values.skillsRequired ? values.skillsRequired.split(",").map((s) => s.trim()).filter(Boolean) : [],
        salaryMin: Number(values.salaryMin) || 0,
        salaryMax: Number(values.salaryMax) || 0,
        openings: Number(values.openings) || 1,
      };
      if (!payload.deadline) delete payload.deadline;
      await addJob(payload);
      alert("Job posted");
      navigate("/my-jobs");
    } catch (e) {
      setStatus(e.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Container className="py-4">
      <Card className="mx-auto shadow-sm" style={{ maxWidth: 720 }}>
        <Card.Body className="p-4">
          <h3 className="mb-3">Post Job</h3>
          <Formik
            initialValues={{
              title: "",
              companyName: user?.companyName || "",
              location: "",
              jobType: "Full-Time",
              experienceLevel: "Fresher",
              salaryMin: "",
              salaryMax: "",
              openings: 1,
              deadline: "",
              skillsRequired: "",
              description: "",
            }}
            validationSchema={schema}
            onSubmit={onSubmit}
          >
            {({ isSubmitting, status }) => (
              <Form>
                {status && <Alert variant="danger">{status}</Alert>}
                <Row className="g-3">
                  <Col md={6}><label className="form-label">Title</label><Field name="title" className="form-control" /><ErrorMessage name="title" component="div" className="text-danger small" /></Col>
                  <Col md={6}><label className="form-label">Company</label><Field name="companyName" className="form-control" /></Col>
                  <Col md={4}>
                    <label className="form-label">Type</label>
                    <Field as="select" name="jobType" className="form-select">
                      {["Full-Time", "Part-Time", "Contract", "Internship", "Remote"].map((t) => <option key={t}>{t}</option>)}
                    </Field>
                  </Col>
                  <Col md={4}>
                    <label className="form-label">Experience</label>
                    <Field as="select" name="experienceLevel" className="form-select">
                      {["Fresher", "1-3 Years", "3-5 Years", "5+ Years"].map((x) => <option key={x}>{x}</option>)}
                    </Field>
                  </Col>
                  <Col md={4}><label className="form-label">Openings</label><Field name="openings" type="number" className="form-control" /></Col>
                  <Col md={6}><label className="form-label">Location</label><Field name="location" className="form-control" /><ErrorMessage name="location" component="div" className="text-danger small" /></Col>
                  <Col md={6}><label className="form-label">Deadline</label><Field name="deadline" type="date" className="form-control" /></Col>
                  <Col md={6}><label className="form-label">Min Salary</label><Field name="salaryMin" type="number" className="form-control" /></Col>
                  <Col md={6}><label className="form-label">Max Salary</label><Field name="salaryMax" type="number" className="form-control" /></Col>
                  <Col md={12}><label className="form-label">Skills (comma separated)</label><Field name="skillsRequired" className="form-control" /></Col>
                  <Col md={12}><label className="form-label">Description</label><Field as="textarea" rows={4} name="description" className="form-control" /><ErrorMessage name="description" component="div" className="text-danger small" /></Col>
                </Row>
                <Button type="submit" className="mt-3" disabled={isSubmitting}>Publish Job</Button>
              </Form>
            )}
          </Formik>
        </Card.Body>
      </Card>
    </Container>
  );
}
