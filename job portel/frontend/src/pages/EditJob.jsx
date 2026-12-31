import { useEffect, useState } from "react";
import { Formik, Form, Field } from "formik";
import { useNavigate, useParams } from "react-router-dom";
import { Container, Card, Row, Col, Alert, Button } from "react-bootstrap";
import { getJobById, updateJob } from "../api/jobApi";

export default function EditJob() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getJobById(id).then(setJob).catch((e) => setError(e.message));
  }, [id]);

  const onSubmit = async (values, { setSubmitting, setStatus }) => {
    try {
      const payload = {
        ...values,
        skillsRequired: values.skillsRequired ? values.skillsRequired.split(",").map((s) => s.trim()).filter(Boolean) : [],
        salaryMin: Number(values.salaryMin) || 0,
        salaryMax: Number(values.salaryMax) || 0,
        openings: Number(values.openings) || 1,
      };
      if (!payload.deadline) delete payload.deadline;
      await updateJob(id, payload);
      alert("Job updated");
      navigate("/my-jobs");
    } catch (e) {
      setStatus(e.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (!job) return <Container className="py-5">{error ? <Alert variant="danger">{error}</Alert> : "Loading..."}</Container>;

  return (
    <Container className="py-4">
      <Card className="mx-auto shadow-sm" style={{ maxWidth: 720 }}>
        <Card.Body className="p-4">
          <h3 className="mb-3">Edit Job</h3>
          <Formik
            enableReinitialize
            initialValues={{
              title: job.title || "",
              companyName: job.companyName || "",
              location: job.location || "",
              jobType: job.jobType || "Full-Time",
              experienceLevel: job.experienceLevel || "Fresher",
              status: job.status || "Open",
              salaryMin: job.salaryMin || 0,
              salaryMax: job.salaryMax || 0,
              openings: job.openings || 1,
              deadline: job.deadline ? job.deadline.split("T")[0] : "",
              skillsRequired: job.skillsRequired?.join(", ") || "",
              description: job.description || "",
            }}
            onSubmit={onSubmit}
          >
            {({ isSubmitting, status }) => (
              <Form>
                {status && <Alert variant="danger">{status}</Alert>}
                <Row className="g-3">
                  <Col md={6}><label className="form-label">Title</label><Field name="title" className="form-control" /></Col>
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
                  <Col md={4}>
                    <label className="form-label">Status</label>
                    <Field as="select" name="status" className="form-select">
                      <option value="Open">Open</option>
                      <option value="Closed">Closed</option>
                    </Field>
                  </Col>
                  <Col md={4}><label className="form-label">Location</label><Field name="location" className="form-control" /></Col>
                  <Col md={4}><label className="form-label">Openings</label><Field name="openings" type="number" className="form-control" /></Col>
                  <Col md={4}><label className="form-label">Deadline</label><Field name="deadline" type="date" className="form-control" /></Col>
                  <Col md={6}><label className="form-label">Min Salary</label><Field name="salaryMin" type="number" className="form-control" /></Col>
                  <Col md={6}><label className="form-label">Max Salary</label><Field name="salaryMax" type="number" className="form-control" /></Col>
                  <Col md={12}><label className="form-label">Skills</label><Field name="skillsRequired" className="form-control" /></Col>
                  <Col md={12}><label className="form-label">Description</label><Field as="textarea" rows={4} name="description" className="form-control" /></Col>
                </Row>
                <Button type="submit" className="mt-3" disabled={isSubmitting}>Update Job</Button>
              </Form>
            )}
          </Formik>
        </Card.Body>
      </Card>
    </Container>
  );
}
