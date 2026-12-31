import { useState } from "react";
import { Formik, Form, Field } from "formik";
import { Container, Row, Col, Card, Alert, Button } from "react-bootstrap";
import { useAuth } from "../context/AuthContext";
import { updateProfile, uploadResume } from "../api/authApi";

export default function Profile() {
  const { user, refreshUser } = useAuth();
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [pic, setPic] = useState(null);
  const [resume, setResume] = useState(null);

  const onSubmit = async (values, { setSubmitting }) => {
    setMsg("");
    setErr("");
    try {
      let payload;
      if (pic) {
        payload = new FormData();
        payload.append("name", values.name);
        if (values.phone) payload.append("phone", values.phone);
        if (values.location) payload.append("location", values.location);
        payload.append("ProfilePic", pic);
      } else {
        payload = { name: values.name, phone: values.phone, location: values.location };
        if (user.role === "candidate") {
          payload.headline = values.headline;
          payload.bio = values.bio;
          payload.skills = values.skills ? values.skills.split(",").map((s) => s.trim()).filter(Boolean) : [];
          payload.experienceYears = Number(values.experienceYears) || 0;
        } else if (user.role === "recruiter") {
          payload.companyName = values.companyName;
          payload.companyLocation = values.companyLocation;
          payload.companyDescription = values.companyDescription;
        }
      }
      const res = await updateProfile(payload);
      refreshUser(res.data);
      setPic(null);
      setMsg("Profile updated");
    } catch (e) {
      setErr(e.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleResume = async (e) => {
    e.preventDefault();
    if (!resume) return;
    setMsg("");
    setErr("");
    try {
      const fd = new FormData();
      fd.append("resume", resume);
      const res = await uploadResume(fd);
      refreshUser({ ...user, resumeUrl: res.resumeUrl, resumeName: res.resumeName });
      setResume(null);
      setMsg("Resume uploaded");
    } catch (e) {
      setErr(e.message);
    }
  };

  return (
    <Container className="py-4">
      <h3 className="fw-bold mb-3">My Profile</h3>
      {msg && <Alert variant="success">{msg}</Alert>}
      {err && <Alert variant="danger">{err}</Alert>}
      <Row className="g-3">
        <Col md={4}>
          <Card className="shadow-sm mb-3 text-center">
            <Card.Body>
              {user?.ProfilePic && (
                <img src={user.ProfilePic} alt={user.name} width={80} height={80} className="rounded-circle mb-2 object-fit-cover" />
              )}
              <h5 className="mb-1">{user?.name}</h5>
              <p className="text-muted small mb-1">{user?.email}</p>
              <span className="badge bg-primary text-uppercase">{user?.role}</span>
            </Card.Body>
          </Card>

          {user?.role === "candidate" && (
            <Card className="shadow-sm">
              <Card.Body>
                <h6>Resume</h6>
                {user?.resumeUrl && (
                  <p className="small">
                    <a href={user.resumeUrl} target="_blank" rel="noreferrer">{user.resumeName || "View Resume"}</a>
                  </p>
                )}
                <form onSubmit={handleResume}>
                  <input type="file" accept=".pdf,.doc,.docx" className="form-control mb-2" onChange={(e) => setResume(e.target.files[0])} />
                  <Button type="submit" size="sm" className="w-100" disabled={!resume}>Upload Resume</Button>
                </form>
              </Card.Body>
            </Card>
          )}
        </Col>

        <Col md={8}>
          <Card className="shadow-sm">
            <Card.Body>
              <Formik
                enableReinitialize
                initialValues={{
                  name: user?.name || "",
                  phone: user?.phone || "",
                  location: user?.location || "",
                  headline: user?.headline || "",
                  bio: user?.bio || "",
                  skills: user?.skills?.join(", ") || "",
                  experienceYears: user?.experienceYears || 0,
                  companyName: user?.companyName || "",
                  companyLocation: user?.companyLocation || "",
                  companyDescription: user?.companyDescription || "",
                }}
                onSubmit={onSubmit}
              >
                {({ isSubmitting }) => (
                  <Form>
                    <Row className="g-3">
                      <Col md={6}><label className="form-label">Name</label><Field name="name" className="form-control" /></Col>
                      <Col md={6}><label className="form-label">Phone</label><Field name="phone" className="form-control" /></Col>
                      <Col md={12}><label className="form-label">Location</label><Field name="location" className="form-control" /></Col>
                      {user?.role === "candidate" && (
                        <>
                          <Col md={12}><label className="form-label">Headline</label><Field name="headline" className="form-control" /></Col>
                          <Col md={12}><label className="form-label">Bio</label><Field as="textarea" rows={2} name="bio" className="form-control" /></Col>
                          <Col md={8}><label className="form-label">Skills (comma separated)</label><Field name="skills" className="form-control" /></Col>
                          <Col md={4}><label className="form-label">Experience (Years)</label><Field name="experienceYears" type="number" className="form-control" /></Col>
                        </>
                      )}
                      {user?.role === "recruiter" && (
                        <>
                          <Col md={6}><label className="form-label">Company Name</label><Field name="companyName" className="form-control" /></Col>
                          <Col md={6}><label className="form-label">Company Location</label><Field name="companyLocation" className="form-control" /></Col>
                          <Col md={12}><label className="form-label">Company Description</label><Field as="textarea" rows={2} name="companyDescription" className="form-control" /></Col>
                        </>
                      )}
                      <Col md={12}>
                        <label className="form-label">Update Profile Picture</label>
                        <input type="file" accept="image/*" className="form-control" onChange={(e) => setPic(e.target.files[0])} />
                      </Col>
                    </Row>
                    <Button type="submit" className="mt-3" disabled={isSubmitting}>Save Profile</Button>
                  </Form>
                )}
              </Formik>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}
