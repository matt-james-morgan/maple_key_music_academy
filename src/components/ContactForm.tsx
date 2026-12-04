import emailjs from "@emailjs/browser";
import { type FormEvent, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Autocomplete,
  Box,
  Button,
  Card,
  CardContent,
  Grid,
  IconButton,
  Snackbar,
  Alert,
  TextField,
  Typography,
} from "@mui/material";
import PhoneIcon from "@mui/icons-material/Phone";
import EmailIcon from "@mui/icons-material/Email";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import SendIcon from "@mui/icons-material/Send";
import AddIcon from "@mui/icons-material/Add";
import CloseIcon from "@mui/icons-material/Close";
import FacebookIcon from "@mui/icons-material/Facebook";
import InstagramIcon from "@mui/icons-material/Instagram";
import YouTubeIcon from "@mui/icons-material/YouTube";
import { INSTRUMENT_SUGGESTIONS } from "../data/instrumentOptions";
import { INSTRUMENT_OPTIONS, SOURCE_OPTIONS } from "../data/registerOptions";

const inputSx = {
  "& .MuiOutlinedInput-root": {
    bgcolor: "#FFFBEF",
    borderRadius: 1,
    "& fieldset": { borderColor: "#26394F" },
    "&:hover fieldset": { borderColor: "#26394F" },
    "&.Mui-focused fieldset": { borderColor: "#26394F" },
  },
  "& .MuiInputBase-input": {
    fontSize: "0.75rem",
    letterSpacing: "0.1em",
    color: "#26394F",
    py: 1.5,
  },
  "& .MuiOutlinedInput-root.MuiInputBase-multiline": {
    pt: 0,
  },
  "& .MuiInputBase-inputMultiline": {
    py: 1.5,
  },
  "& .MuiInputBase-input::placeholder": {
    color: "rgba(38,57,79,0.5)",
    opacity: 1,
  },
};

/** Native <select> styling to match the text inputs (placeholder-coloured until chosen). */
const selectSx = (hasValue: boolean) => ({
  ...inputSx,
  "& .MuiNativeSelect-select": {
    color: hasValue ? "#26394F" : "rgba(38,57,79,0.5)",
    // Tighter tracking on phones so "How did you hear about us?" fits.
    letterSpacing: { xs: "0.03em", sm: "0.1em" },
  },
  "& .MuiNativeSelect-select option": { color: "#26394F" },
});

const MAX_STUDENTS = 8;

interface Student {
  name: string;
  age: string;
}

// Canadian postal code, with or without the middle space (e.g. N1H 2X3 / n1h2x3).
const POSTAL_CODE_PATTERN = "[A-Za-z]\\d[A-Za-z] ?\\d[A-Za-z]\\d";

interface Props {
  messagePlaceholder?: string;
  /** "register" shows the free-trial fields (/register); "contact" is the short home-page form. */
  variant?: "contact" | "register";
  submitLabel?: string;
}

const ContactForm = ({
  messagePlaceholder = "Insert your message!",
  variant = "contact",
  submitLabel = "Send Message",
}: Props) => {
  const isRegister = variant === "register";
  const [searchParams] = useSearchParams();
  const refId = searchParams.get("refId")?.trim() || "";
  const utmSource = searchParams.get("utm_source") ?? "";
  const utmCampaign = searchParams.get("utm_campaign") ?? "";
  const initialSource = refId ? "Referral" : "";
  const [source, setSource] = useState(initialSource);
  const [instrument, setInstrument] = useState("");
  const [sending, setSending] = useState(false);
  // One entry per student row. Ids keep each row's inputs in place when another is removed.
  const nextStudentId = useRef(1);
  const [studentIds, setStudentIds] = useState<number[]>([0]);
  const [focusStudentId, setFocusStudentId] = useState<number | null>(null);
  const addStudentRef = useRef<HTMLButtonElement>(null);

  const addStudent = () => {
    const id = nextStudentId.current++;
    setStudentIds((ids) => [...ids, id]);
    setFocusStudentId(id);
  };
  const removeStudent = (id: number) => {
    setStudentIds((ids) => ids.filter((x) => x !== id));
    // The removed row's button is gone; move focus to "Add another student" once it renders.
    requestAnimationFrame(() => addStudentRef.current?.focus());
  };
  const [toast, setToast] = useState<{
    open: boolean;
    severity: "success" | "error";
    message: string;
  }>({ open: false, severity: "success", message: "" });

  const sendEmail = (e: FormEvent<HTMLFormElement>) => {
    // The form must never submit natively: its data would end up in the URL.
    e.preventDefault();
    if (sending) return;
    const form = e.currentTarget;

    const data = new FormData(form);
    const params: Record<string, string> = {};
    data.forEach((value, key) => {
      if (key === "studentName" || key === "studentAge") return;
      if (typeof value === "string") params[key] = value.trim();
    });

    // Student rows: parallel name/age inputs, in the order they appear on the form.
    const names = data.getAll("studentName").map((v) => String(v).trim());
    const ages = data.getAll("studentAge").map((v) => String(v).trim());
    const students: Student[] = names
      .map((name, i) => ({ name, age: ages[i] ?? "" }))
      .filter((st) => st.name || st.age);
    if (students.length) {
      // One line for the lead tracker, e.g. "Emma 7, Leo 10".
      params.studentSummary = students
        .map((st) => [st.name, st.age].filter(Boolean).join(" "))
        .join(", ");
    }

    const now = new Date();
    params.time = now.toLocaleString();
    params.date = now.toLocaleDateString("en-CA"); // YYYY-MM-DD for the lead tracker

    if (params.postalCode) {
      params.postalCode = params.postalCode.toUpperCase().replace(/\s+/g, "");
    }
    // Referral links (?refId=) count as a referral even on the short contact form.
    if (refId && !params.source) params.source = "Referral";
    if (params.source === "Referral") {
      params.referredBy ||= refId;
    } else {
      delete params.referredBy;
    }
    // Leave empty values out, so the template's {{#field}} sections don't render.
    for (const key of Object.keys(params)) {
      if (!params[key]) delete params[key];
    }

    const templateId = isRegister
      ? import.meta.env.VITE_EMAILJS_REGISTER_TEMPLATE_ID?.trim() ||
        import.meta.env.VITE_EMAILJS_TEMPLATE_ID
      : import.meta.env.VITE_EMAILJS_TEMPLATE_ID;

    setSending(true);
    emailjs
      .send(
        import.meta.env.VITE_EMAILJS_SERVICE_ID,
        templateId,
        // `students` is a list: the template repeats its {{#students}} rows per student.
        students.length ? { ...params, students } : params,
        import.meta.env.VITE_EMAILJS_PUBLIC_KEY,
      )
      .then(
        () => {
          form.reset();
          setSource(initialSource);
          setInstrument("");
          setStudentIds([nextStudentId.current++]);
          setFocusStudentId(null);
          setToast({
            open: true,
            severity: "success",
            message: isRegister
              ? "Thanks! We'll call you within 24 hours to book your free trial."
              : "Message sent successfully!",
          });
        },
        () => {
          setToast({
            open: true,
            severity: "error",
            message: "Something went wrong. Please try again.",
          });
        },
      )
      .finally(() => setSending(false));
  };

  return (
    <>
      <Grid container spacing={{ xs: 2, lg: 8 }} alignItems="flex-start">
        {/* Left — Form */}
        <Grid size={{ xs: 12, lg: 6 }}>
          <Box
            component="form"
            method="post"
            onSubmit={sendEmail}
            sx={{ display: "flex", flexDirection: "column", gap: 2 }}
          >
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  name="firstName"
                  placeholder="First Name"
                  required
                  sx={inputSx}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  name="lastName"
                  placeholder="Last Name"
                  required
                  sx={inputSx}
                />
              </Grid>
            </Grid>

            <TextField
              fullWidth
              name="email"
              type="email"
              autoComplete="email"
              placeholder="Email Address"
              required
              slotProps={{ htmlInput: { "aria-label": "Email address" } }}
              sx={inputSx}
            />
            <TextField
              fullWidth
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder={isRegister ? "Phone Number" : "Phone Number (Optional)"}
              required={isRegister}
              slotProps={{ htmlInput: { "aria-label": "Phone number" } }}
              sx={inputSx}
            />

            {isRegister ? (
              <>
                <TextField
                  fullWidth
                  name="postalCode"
                  autoComplete="postal-code"
                  placeholder="Postal Code"
                  required
                  slotProps={{
                    htmlInput: {
                      "aria-label": "Postal code",
                      pattern: POSTAL_CODE_PATTERN,
                      title: "A Canadian postal code, e.g. N1H 2X3",
                      maxLength: 7,
                      autoCapitalize: "characters",
                      spellCheck: false,
                    },
                  }}
                  sx={{
                    ...inputSx,
                    "& .MuiInputBase-input:not(:placeholder-shown)": {
                      textTransform: "uppercase",
                    },
                  }}
                />
                <Box
                  component="fieldset"
                  sx={{ border: 0, m: 0, p: 0, minWidth: 0 }}
                >
                  <Box
                    component="legend"
                    sx={{
                      p: 0,
                      mb: 1,
                      color: "#26394F",
                      fontSize: "0.75rem",
                      fontWeight: 700,
                      textTransform: "uppercase",
                      letterSpacing: "0.08em",
                    }}
                  >
                    Student(s)
                  </Box>
                  <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
                    {studentIds.map((id, index) => {
                      const n = index + 1;
                      return (
                        <Box key={id} sx={{ display: "flex", gap: 1, alignItems: "center" }}>
                          <TextField
                            name="studentName"
                            placeholder="Student Name"
                            required
                            autoComplete="off"
                            autoFocus={id === focusStudentId}
                            slotProps={{
                              htmlInput: { "aria-label": `Student ${n} name` },
                            }}
                            sx={{ ...inputSx, flex: 1, minWidth: 0 }}
                          />
                          <TextField
                            name="studentAge"
                            placeholder="Age"
                            required
                            slotProps={{
                              htmlInput: {
                                "aria-label": `Student ${n} age`,
                                inputMode: "numeric",
                                pattern: "[0-9]{1,2}",
                                maxLength: 2,
                                title: "Age in years, e.g. 7",
                              },
                            }}
                            sx={{ ...inputSx, width: "5.5rem", flexShrink: 0 }}
                          />
                          {studentIds.length > 1 && (
                            <IconButton
                              type="button"
                              onClick={() => removeStudent(id)}
                              aria-label={`Remove student ${n}`}
                              sx={{ color: "#26394F", width: 44, height: 44, flexShrink: 0 }}
                            >
                              <CloseIcon />
                            </IconButton>
                          )}
                        </Box>
                      );
                    })}
                  </Box>
                  {studentIds.length < MAX_STUDENTS && (
                    <Button
                      ref={addStudentRef}
                      type="button"
                      onClick={addStudent}
                      startIcon={<AddIcon />}
                      sx={{
                        mt: 1,
                        minHeight: 44,
                        px: 1,
                        color: "#26394F",
                        fontSize: "0.75rem",
                        fontWeight: 700,
                        letterSpacing: "0.08em",
                      }}
                    >
                      Add another student
                    </Button>
                  )}
                </Box>
                <TextField
                  select
                  fullWidth
                  name="instrument"
                  value={instrument}
                  onChange={(e) => setInstrument(e.target.value)}
                  slotProps={{
                    select: { native: true },
                    htmlInput: { "aria-label": "Instrument (optional)" },
                  }}
                  sx={selectSx(!!instrument)}
                >
                  <option value="">Instrument (Optional)</option>
                  {INSTRUMENT_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </TextField>
                <TextField
                  select
                  fullWidth
                  name="source"
                  required
                  value={source}
                  onChange={(e) => setSource(e.target.value)}
                  slotProps={{
                    select: { native: true },
                    htmlInput: { "aria-label": "How did you hear about us?" },
                  }}
                  sx={selectSx(!!source)}
                >
                  <option value="" disabled>
                    How Did You Hear About Us?
                  </option>
                  {SOURCE_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </TextField>
                {source === "Referral" && (
                  <TextField
                    fullWidth
                    name="referredBy"
                    placeholder="Who Referred You?"
                    defaultValue={refId}
                    slotProps={{
                      htmlInput: { "aria-label": "Who referred you?" },
                    }}
                    sx={inputSx}
                  />
                )}
                <TextField
                  fullWidth
                  name="message"
                  multiline
                  rows={5}
                  placeholder={messagePlaceholder}
                  slotProps={{
                    htmlInput: { "aria-label": "Message (optional)" },
                  }}
                  sx={inputSx}
                />
                <input type="hidden" name="utmSource" value={utmSource} />
                <input type="hidden" name="utmCampaign" value={utmCampaign} />
              </>
            ) : (
              <>
                <Autocomplete
                  freeSolo
                  options={[...INSTRUMENT_SUGGESTIONS]}
                  sx={inputSx}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      name="instrument"
                      placeholder="Instrument (Optional)"
                      sx={inputSx}
                    />
                  )}
                />
                <TextField
                  fullWidth
                  name="message"
                  multiline
                  rows={5}
                  placeholder={messagePlaceholder}
                  sx={inputSx}
                />

                <Autocomplete
                  freeSolo
                  disabled={!!refId}
                  value={refId ? `Referred by ${refId}` : undefined}
                  options={[
                    "Facebook",
                    "Instagram",
                    "YouTube",
                    "Google Search",
                    "Word of Mouth",
                    "Flyer / Poster",
                  ]}
                  sx={{
                    "&.Mui-disabled .MuiOutlinedInput-root": { bgcolor: "#FFFBEF" },
                    "&.Mui-disabled .MuiInputBase-input.Mui-disabled": {
                      WebkitTextFillColor: "#26394F",
                      color: "#26394F",
                    },
                  }}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      name="source"
                      placeholder="How Did You Hear About Us?"
                      sx={inputSx}
                    />
                  )}
                />
              </>
            )}

            <Box sx={{ pt: 1 }}>
              <Button
                type="submit"
                variant="contained"
                disabled={sending}
                endIcon={<SendIcon />}
                sx={{
                  bgcolor: { xs: "#26394F", md: "#AC3F30" },
                  color: "#FFFBEF",
                  px: 4,
                  py: 1.5,
                  borderRadius: 1,
                  fontWeight: 600,
                  textTransform: "uppercase",
                  letterSpacing: "0.1em",
                  fontSize: "0.875rem",
                  "&:hover": { bgcolor: { xs: "#1a2836", md: "#8e3427" } },
                }}
              >
                {sending ? "Sending…" : submitLabel}
              </Button>
            </Box>
          </Box>
        </Grid>

        {/* Right — Contact Info Card */}
        <Grid size={{ xs: 12, lg: 6 }}>
          <Card sx={{ bgcolor: "#AC3F30", borderRadius: 2 }}>
            <CardContent sx={{ p: { xs: 4, md: 5 } }}>
              <Typography
                variant="h4"
                sx={{ color: "#FFFBEF", mb: 4, fontSize: { xs: "1.25rem", md: "2.125rem" } }}
              >
                Contact Us Directly:
              </Typography>

              <Box
                sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}
              >
                {[
                  { icon: <PhoneIcon />, text: "(705) 978-2131" },
                  {
                    icon: <EmailIcon />,
                    text: "maplekeymusic.academy@gmail.com",
                    href: "mailto:maplekeymusic.academy@gmail.com",
                  },
                  { icon: <LocationOnIcon />, text: "Toronto & Guelph" },
                ].map((item, i) => (
                  <Box
                    key={i}
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 2,
                      minWidth: 0,
                    }}
                  >
                    <Box
                      sx={{
                        bgcolor: "#26394F",
                        borderRadius: "50%",
                        p: 1.25,
                        display: "flex",
                        flexShrink: 0,
                        color: "#FFFBEF",
                      }}
                    >
                      {item.icon}
                    </Box>
                    {item.href ? (
                      <Typography
                        component="a"
                        href={item.href}
                        sx={{
                          color: "#FFFBEF",
                          textTransform: "uppercase",
                          letterSpacing: "0.05em",
                          fontSize: { xs: "0.8rem", md: "0.875rem" },
                          fontWeight: 500,
                          textDecoration: "none",
                          py: 1.5,
                          minWidth: 0,
                          overflowWrap: "break-word",
                          wordBreak: "break-word",
                          "&:hover": { textDecoration: "underline" },
                        }}
                      >
                        {item.text}
                      </Typography>
                    ) : (
                      <Typography
                        sx={{
                          color: "#FFFBEF",
                          textTransform: "uppercase",
                          letterSpacing: "0.1em",
                          fontSize: { xs: "0.75rem", md: "0.875rem" },
                          fontWeight: 500,
                        }}
                      >
                        {item.text}
                      </Typography>
                    )}
                  </Box>
                ))}
              </Box>

              <Box sx={{ mt: 5 }}>
                <Typography
                  sx={{
                    color: "#FFFBEF",
                    textTransform: "uppercase",
                    letterSpacing: "0.1em",
                    fontSize: "0.875rem",
                    fontWeight: 600,
                    mb: 2,
                  }}
                >
                  Follow Us
                </Typography>
                <Box sx={{ display: "flex", gap: 1 }}>
                  {[
                    {
                      icon: <FacebookIcon sx={{ fontSize: 28 }} />,
                      label: "Facebook",
                      href: "https://www.facebook.com/61580407531156/",
                    },
                    {
                      icon: <InstagramIcon sx={{ fontSize: 28 }} />,
                      label: "Instagram",
                      href: "https://www.instagram.com/maple.key.music.academy/",
                    },
                    {
                      icon: <YouTubeIcon sx={{ fontSize: 28 }} />,
                      label: "YouTube",
                      href: "https://www.youtube.com/channel/UCMqsn3yRl_gJJCjLrltpIWA",
                    },
                  ].map((s) => (
                    <IconButton
                      key={s.label}
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={s.label}
                      sx={{
                        color: "#FFFBEF",
                        "&:hover": { color: "rgba(255,251,239,0.7)" },
                      }}
                    >
                      {s.icon}
                    </IconButton>
                  ))}
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Snackbar
        open={toast.open}
        autoHideDuration={5000}
        onClose={() => setToast((prev) => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          onClose={() => setToast((prev) => ({ ...prev, open: false }))}
          severity={toast.severity}
          variant="filled"
          sx={{ width: "100%", fontSize: "0.9rem" }}
        >
          {toast.message}
        </Alert>
      </Snackbar>
    </>
  );
};

export default ContactForm;
