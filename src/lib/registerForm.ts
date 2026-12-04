import { z } from "zod";
import { INSTRUMENT_OPTIONS, SOURCE_OPTIONS } from "../data/registerOptions";

/**
 * Validation and clean-up for the free-trial form (/register and the home page's #contact).
 * The browser only collects strings; this decides what is valid and what gets emailed.
 * It runs in the browser, so it helps families fix typos; it is not a security boundary.
 */

const requiredText = (message: string) => z.string().trim().min(1, message);

/** Optional free text: blank becomes undefined so it is left out of the email. */
const optionalText = z
  .string()
  .trim()
  .optional()
  .transform((value) => value || undefined);

// Canadian postal code, with or without the middle space (N1H 2X3 / n1h2x3).
const POSTAL_CODE = /^[A-Za-z]\d[A-Za-z] ?\d[A-Za-z]\d$/;

export const MAX_STUDENT_AGE = 99;

const student = z.object({
  name: requiredText("Enter the student's name."),
  age: z
    .string()
    .trim()
    .min(1, "Enter the student's age.")
    .regex(/^\d+$/, "Enter the age as a number, e.g. 7.")
    .refine(
      (age) => Number(age) >= 1 && Number(age) <= MAX_STUDENT_AGE,
      `Enter an age from 1 to ${MAX_STUDENT_AGE}.`,
    ),
});

/** The fields one by one; checkField() uses them to check a single field on blur. */
export const registerFields = z.object({
  firstName: requiredText("Enter your first name."),
  lastName: requiredText("Enter your last name."),
  email: requiredText("Enter your email address.").pipe(
    z.email("Enter a valid email address, e.g. name@example.com."),
  ),
  phone: requiredText("Enter your phone number.").refine((phone) => {
    const digits = phone.replace(/\D/g, "");
    return digits.length === 10 || (digits.length === 11 && digits.startsWith("1"));
  }, "Enter a 10-digit phone number, e.g. 519-555-0123."),
  postalCode: requiredText("Enter your postal code.")
    .regex(POSTAL_CODE, "Enter a Canadian postal code, e.g. N1H 2X3.")
    .transform((code) => code.toUpperCase().replace(/\s+/g, "")),
  students: z.array(student).min(1, "Add at least one student."),
  instrument: z
    .union([z.enum(INSTRUMENT_OPTIONS), z.literal("")])
    .optional()
    .transform((value) => value || undefined),
  source: z
    .union([z.enum(SOURCE_OPTIONS), z.literal("")])
    .optional()
    .transform((value) => value || undefined),
  referredBy: optionalText,
  message: optionalText,
  utmSource: optionalText,
  utmCampaign: optionalText,
});

export const registerSchema = registerFields
  // "Who referred you?" only counts when the source is Referral.
  .transform((data) =>
    data.source === "Referral" ? data : { ...data, referredBy: undefined },
  );

export type RegisterInput = z.input<typeof registerSchema>;
export type RegisterData = z.output<typeof registerSchema>;

/**
 * Check one field, keyed like the errors ("email", "students.1.age").
 * Returns its error message, or undefined when the value is fine.
 */
export const checkField = (key: string, value: string): string | undefined => {
  const [first, , last] = key.split(".");
  const schema =
    first === "students"
      ? student.shape[last as keyof typeof student.shape]
      : registerFields.shape[first as keyof typeof registerFields.shape];
  if (!schema) return undefined;
  const result = schema.safeParse(value);
  return result.success ? undefined : result.error.issues[0]?.message;
};

/** Field errors keyed by path, e.g. "email" or "students.1.age" (first message per field). */
export const fieldErrors = (error: z.ZodError): Record<string, string> => {
  const errors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".");
    errors[key] ??= issue.message;
  }
  return errors;
};
