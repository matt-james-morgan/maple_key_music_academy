import emailjs from "@emailjs/browser";
import {
  type FocusEvent,
  type FormEvent,
  type ReactNode,
  useId,
  useRef,
  useState,
} from "react";
import { useSearchParams } from "react-router-dom";
import {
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
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import FacebookIcon from "@mui/icons-material/Facebook";
import InstagramIcon from "@mui/icons-material/Instagram";
import YouTubeIcon from "@mui/icons-material/YouTube";
import { INSTRUMENT_OPTIONS, SOURCE_OPTIONS } from "../data/registerOptions";
import {
  checkField,
  fieldErrors,
  MAX_STUDENT_AGE,
  registerSchema,
} from "../lib/registerForm";

const inputSx = {
  "& .MuiOutlinedInput-root": {
    bgcolor: "#FFFBEF",
    borderRadius: 1,
    "& fieldset": { borderColor: "#26394F" },
    "&:hover fieldset": { borderColor: "#26394F" },
    "&.Mui-focused fieldset": { borderColor: "#26394F" },
    "&.Mui-error fieldset": { borderColor: "#AC3F30", borderWidth: 2 },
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
  // Error text in navy (red on the teal background is too faint), with an icon so it isn't colour alone.
  "& .MuiFormHelperText-root, & .MuiFormHelperText-root.Mui-error": {
    mx: 0,
    color: "#26394F",
    fontWeight: 600,
    letterSpacing: "0.03em",
  },
};

/** Native <select> styling to match the text inputs (placeholder-coloured until chosen). */
const selectSx = (hasValue: boolean) => ({
  ...inputSx,
  "& .MuiNativeSelect-select": {
    color: hasValue ? "#26394F" : "rgba(38,57,79,0.5)",
    // Slightly tighter tracking on phones so the placeholder fits.
    letterSpacing: { xs: "0.05em", sm: "0.1em" },
  },
  "& .MuiNativeSelect-select option": { color: "#26394F" },
});

const MAX_STUDENTS = 8;

const ErrorText = ({ children }: { children: ReactNode }) => (
  <Box component="span" sx={{ display: "inline-flex", alignItems: "center", gap: 0.5 }}>
    <ErrorOutlineIcon titleAccess="Error" sx={{ fontSize: "1rem", color: "#AC3F30" }} />
    {children}
  </Box>
);

/** The free-trial form, used on /register and in the home page's #contact section. */
const ContactForm = () => {
  const [searchParams] = useSearchParams();
  const refId = searchParams.get("refId")?.trim() || "";
  const utmSource = searchParams.get("utm_source") ?? "";
  const utmCampaign = searchParams.get("utm_campaign") ?? "";
  // A referral link (?refId=Name) pre-selects Referral and fills in who referred them.
  const initialSource = refId ? "Referral" : "";
  const [source, setSource] = useState(initialSource);
  const [instrument, setInstrument] = useState("");
  const [sending, setSending] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  // Fields the family has typed in or changed: only these are checked on blur.
  const edited = useRef(new Set<string>());
  const [announcement, setAnnouncement] = useState("");
  const announceTimer = useRef<number | undefined>(undefined);
  // One entry per student row. Ids keep each row's inputs in place when another is removed.
  const nextStudentId = useRef(1);
  const [studentIds, setStudentIds] = useState<number[]>([0]);
  const [focusStudentId, setFocusStudentId] = useState<number | null>(null);
  const addStudentRef = useRef<HTMLButtonElement>(null);
  const formId = useId();
  const [toast, setToast] = useState<{
    open: boolean;
    severity: "success" | "error";
    message: string;
  }>({ open: false, severity: "success", message: "" });

  const addStudent = () => {
    const id = nextStudentId.current++;
    setStudentIds((ids) => [...ids, id]);
    setFocusStudentId(id);
  };
  const removeStudent = (id: number) => {
    setStudentIds((ids) => ids.filter((x) => x !== id));
    // Row errors are keyed by position, so they no longer line up: clear them.
    setErrors((prev) =>
      Object.fromEntries(Object.entries(prev).filter(([key]) => !key.startsWith("students."))),
    );
    for (const key of edited.current) {
      if (key.startsWith("students.")) edited.current.delete(key);
    }
    // The removed row's button is gone; move focus to "Add another student" once it renders.
    requestAnimationFrame(() => addStudentRef.current?.focus());
  };

  /** Props that show a field's error (if any) and tag it for focusing. */
  const field = (key: string) => ({
    error: !!errors[key],
    helperText: errors[key] ? <ErrorText>{errors[key]}</ErrorText> : undefined,
  });

  const setFieldError = (key: string, message?: string) =>
    setErrors((prev) => {
      if (prev[key] === message) return prev;
      const next = { ...prev };
      if (message) next[key] = message;
      else delete next[key];
      return next;
    });

  // While typing: note the field was edited, and clear its error until they leave it.
  const handleEdit = (e: FormEvent<HTMLFormElement>) => {
    const key = (e.target as HTMLElement).dataset?.field;
    if (!key) return;
    edited.current.add(key);
    if (errors[key]) setFieldError(key);
  };

  // On leaving a field: check it (only once it has been edited, so tabbing past
  // an empty field doesn't flag it), and announce a new error to screen readers.
  const handleBlur = (e: FocusEvent<HTMLFormElement>) => {
    const el: EventTarget = e.target;
    if (
      !(el instanceof HTMLInputElement) &&
      !(el instanceof HTMLSelectElement) &&
      !(el instanceof HTMLTextAreaElement)
    ) {
      return;
    }
    const key = el.dataset.field;
    if (!key || !edited.current.has(key)) return;
    const message = checkField(key, el.value);
    setFieldError(key, message);
    window.clearTimeout(announceTimer.current);
    setAnnouncement("");
    if (message && message !== errors[key]) {
      const label = el.getAttribute("aria-label") ?? "";
      // Wait until the screen reader has read the next field before speaking.
      announceTimer.current = window.setTimeout(
        () => setAnnouncement(`${label}: ${message}`),
        500,
      );
    }
  };

  const sendEmail = (e: FormEvent<HTMLFormElement>) => {
    // The form must never submit natively: its data would end up in the URL.
    e.preventDefault();
    if (sending) return;
    const form = e.currentTarget;

    const data = new FormData(form);
    const text = (key: string) => String(data.get(key) ?? "");
    const ages = data.getAll("studentAge").map(String);
    const result = registerSchema.safeParse({
      firstName: text("firstName"),
      lastName: text("lastName"),
      email: text("email"),
      phone: text("phone"),
      postalCode: text("postalCode"),
      students: data
        .getAll("studentName")
        .map((name, i) => ({ name: String(name), age: ages[i] ?? "" })),
      instrument: text("instrument"),
      source: text("source"),
      referredBy: text("referredBy"),
      message: text("message"),
      utmSource: text("utmSource"),
      utmCampaign: text("utmCampaign"),
    });

    if (!result.success) {
      const errs = fieldErrors(result.error);
      setErrors(errs);
      // Move focus to the first field with an error, in form order.
      Array.from(form.querySelectorAll<HTMLElement>("[data-field]"))
        .find((el) => el.dataset.field! in errs)
        ?.focus();
      return;
    }
    setErrors({});

    const { students, ...fields } = result.data;
    const now = new Date();
    const params = {
      // Leave empty values out, so the template's {{#field}} sections don't render.
      ...Object.fromEntries(
        Object.entries(fields).filter(([, value]) => value !== undefined),
      ),
      // A list: the template repeats its {{#students}} rows once per student.
      students,
      // One line for the lead tracker, e.g. "Emma 7, Leo 10".
      studentSummary: students.map((st) => `${st.name} ${st.age}`).join(", "),
      time: now.toLocaleString(),
      date: now.toLocaleDateString("en-CA"), // YYYY-MM-DD
    };

    setSending(true);
    emailjs
      .send(
        import.meta.env.VITE_EMAILJS_SERVICE_ID,
        import.meta.env.VITE_EMAILJS_REGISTER_TEMPLATE_ID?.trim() ||
          import.meta.env.VITE_EMAILJS_TEMPLATE_ID,
        params,
        import.meta.env.VITE_EMAILJS_PUBLIC_KEY,
      )
      .then(
        () => {
          form.reset();
          edited.current.clear();
          setSource(initialSource);
          setInstrument("");
          setStudentIds([nextStudentId.current++]);
          setFocusStudentId(null);
          setToast({
            open: true,
            severity: "success",
            message: "Thanks! We'll call you within 24 hours to book your free trial.",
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
            noValidate // Zod checks the form, so the browser's own bubbles don't compete.
            onSubmit={sendEmail}
            onInput={handleEdit}
            onChange={handleEdit}
            onBlur={handleBlur}
            sx={{ display: "flex", flexDirection: "column", gap: 2 }}
          >
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  name="firstName"
                  autoComplete="given-name"
                  placeholder="First Name *"
                  required
                  {...field("firstName")}
                  slotProps={{
                    htmlInput: { "aria-label": "First name", "data-field": "firstName" },
                  }}
                  sx={inputSx}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  name="lastName"
                  autoComplete="family-name"
                  placeholder="Last Name *"
                  required
                  {...field("lastName")}
                  slotProps={{
                    htmlInput: { "aria-label": "Last name", "data-field": "lastName" },
                  }}
                  sx={inputSx}
                />
              </Grid>
            </Grid>

            <TextField
              fullWidth
              name="email"
              type="email"
              autoComplete="email"
              placeholder="Email Address *"
              required
              {...field("email")}
              slotProps={{
                htmlInput: {
                  "aria-label": "Email address",
                  "data-field": "email",
                  autoCapitalize: "none",
                  spellCheck: false,
                },
              }}
              sx={inputSx}
            />
            <TextField
              fullWidth
              name="phone"
              type="tel"
              autoComplete="tel"
              placeholder="Phone Number *"
              required
              {...field("phone")}
              slotProps={{
                htmlInput: { "aria-label": "Phone number", "data-field": "phone" },
              }}
              sx={inputSx}
            />
            <TextField
              fullWidth
              name="postalCode"
              autoComplete="postal-code"
              placeholder="Postal Code *"
              required
              {...field("postalCode")}
              slotProps={{
                htmlInput: {
                  "aria-label": "Postal code",
                  "data-field": "postalCode",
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

            <Box component="fieldset" sx={{ border: 0, m: 0, p: 0, minWidth: 0 }}>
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
                  const nameKey = `students.${index}.name`;
                  const ageKey = `students.${index}.age`;
                  const rowErrors = [errors[nameKey], errors[ageKey]].filter(Boolean);
                  const errorId = `${formId}-student-${id}-error`;
                  return (
                    <Box key={id}>
                      <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
                        <TextField
                          name="studentName"
                          placeholder="Student Name *"
                          required
                          autoComplete="off"
                          autoFocus={id === focusStudentId}
                          error={!!errors[nameKey]}
                          slotProps={{
                            htmlInput: {
                              "aria-label": `Student ${n} name`,
                              "data-field": nameKey,
                              "aria-describedby": errors[nameKey] ? errorId : undefined,
                            },
                          }}
                          sx={{ ...inputSx, flex: 1, minWidth: 0 }}
                        />
                        <TextField
                          name="studentAge"
                          type="number"
                          placeholder="Age *"
                          required
                          error={!!errors[ageKey]}
                          slotProps={{
                            htmlInput: {
                              "aria-label": `Student ${n} age`,
                              "data-field": ageKey,
                              "aria-describedby": errors[ageKey] ? errorId : undefined,
                              inputMode: "numeric",
                              min: 1,
                              max: MAX_STUDENT_AGE,
                              step: 1,
                            },
                          }}
                          sx={{
                            ...inputSx,
                            width: "5.5rem",
                            flexShrink: 0,
                            // No spinner arrows: they crowd the "Age *" placeholder, and phones show a number pad.
                            "& input[type=number]": { MozAppearance: "textfield" },
                            "& input::-webkit-outer-spin-button, & input::-webkit-inner-spin-button": {
                              WebkitAppearance: "none",
                              m: 0,
                            },
                          }}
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
                      {rowErrors.length > 0 && (
                        <Typography
                          id={errorId}
                          component="p"
                          sx={{
                            mt: 0.5,
                            color: "#26394F",
                            fontSize: "0.75rem",
                            fontWeight: 600,
                            letterSpacing: "0.03em",
                          }}
                        >
                          <ErrorText>{rowErrors.join(" ")}</ErrorText>
                        </Typography>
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
              {...field("instrument")}
              slotProps={{
                select: { native: true },
                htmlInput: { "aria-label": "Instrument", "data-field": "instrument" },
              }}
              sx={selectSx(!!instrument)}
            >
              <option value="">Instrument</option>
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
              value={source}
              onChange={(e) => setSource(e.target.value)}
              {...field("source")}
              slotProps={{
                select: { native: true },
                htmlInput: {
                  "aria-label": "How did you hear about us?",
                  "data-field": "source",
                },
              }}
              sx={selectSx(!!source)}
            >
              <option value="">How Did You Find Us?</option>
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
                  htmlInput: { "aria-label": "Who referred you?", "data-field": "referredBy" },
                }}
                sx={inputSx}
              />
            )}
            <TextField
              fullWidth
              name="message"
              multiline
              rows={5}
              placeholder="Anything else we should know? e.g. a teacher you're interested in, experience so far"
              slotProps={{
                htmlInput: { "aria-label": "Message", "data-field": "message" },
              }}
              sx={inputSx}
            />
            <input type="hidden" name="utmSource" value={utmSource} />
            <input type="hidden" name="utmCampaign" value={utmCampaign} />
            {/* Reads out an error that appears when the family leaves a field. */}
            <Box
              aria-live="polite"
              sx={{
                position: "absolute",
                width: "1px",
                height: "1px",
                overflow: "hidden",
                clip: "rect(0 0 0 0)",
                whiteSpace: "nowrap",
              }}
            >
              {announcement}
            </Box>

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
                {sending ? "Sending…" : "Book my free trial"}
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
