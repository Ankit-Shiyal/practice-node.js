import { Link, useNavigate } from "react-router-dom";
import { Navbar as BsNavbar, Nav, Container, Button, Badge } from "react-bootstrap";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, handleLogout } = useAuth();
  const navigate = useNavigate();

  const logout = async () => {
    await handleLogout();
    navigate("/login");
  };

  return (
    <BsNavbar bg="dark" variant="dark" expand="lg">
      <Container>
        <BsNavbar.Brand as={Link} to="/" className="fw-bold">JobSpace</BsNavbar.Brand>
        <BsNavbar.Toggle />
        <BsNavbar.Collapse>
          <Nav className="ms-auto align-items-lg-center gap-lg-2">
            <Nav.Link as={Link} to="/">Home</Nav.Link>
            <Nav.Link as={Link} to="/jobs">Jobs</Nav.Link>
            {user?.role === "candidate" && (
              <Nav.Link as={Link} to="/my-applications">My Applications</Nav.Link>
            )}
            {user?.role === "recruiter" && (
              <>
                <Nav.Link as={Link} to="/add-job">Post Job</Nav.Link>
                <Nav.Link as={Link} to="/my-jobs">My Jobs</Nav.Link>
              </>
            )}
            {user?.role === "admin" && (
              <Nav.Link as={Link} to="/admin">Admin</Nav.Link>
            )}
            {user ? (
              <>
                <Nav.Link as={Link} to="/profile">
                  {user.name} <Badge bg="primary" className="text-uppercase">{user.role}</Badge>
                </Nav.Link>
                <Button size="sm" variant="outline-light" onClick={logout}>Logout</Button>
              </>
            ) : (
              <>
                <Nav.Link as={Link} to="/login">Login</Nav.Link>
                <Button as={Link} to="/register" size="sm" variant="primary">Register</Button>
              </>
            )}
          </Nav>
        </BsNavbar.Collapse>
      </Container>
    </BsNavbar>
  );
}
