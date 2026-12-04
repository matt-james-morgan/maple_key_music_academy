import { Box, Container, Typography } from "@mui/material";
import ContactForm from "../components/ContactForm";

const Register = () => {
  return (
    <Box
      sx={{
        bgcolor: "#96B3AD",
        minHeight: "100vh",
        pt: { xs: 14, md: 18 },
        pb: { xs: 8, md: 12 },
      }}
    >
      <Container maxWidth="lg">
        <Typography
          variant="h2"
          sx={{ color: "#26394F", mb: 1, fontStyle: "italic" }}
        >
          Book your free trial lesson
        </Typography>
        <Typography
          sx={{
            color: "#26394F",
            fontSize: "0.75rem",
            textTransform: "uppercase",
            letterSpacing: "0.1em",
            mb: 4,
            lineHeight: 1.8,
          }}
        >
          Tell us a little about your family and we'll call you within 24 hours to book your free trial lesson.
        </Typography>
        <ContactForm />
      </Container>
    </Box>
  );
};

export default Register;
