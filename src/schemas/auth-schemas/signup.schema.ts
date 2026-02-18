import { z as zod } from "zod";

export const passwordValidation = new RegExp(
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/
);

export const signupSchema = zod
  .object({
    user_name: zod
      .string()
      .trim()
      .min(3, { error: "User Name must contain at least 3 characters" }),
    password: zod
      .string()
      .trim()
      .min(8, { message: "Password must be a minimum of 8 characters" })
      .regex(passwordValidation, {
        message:
          "Password must include at least one uppercase letter, one lowercase letter, one number, and one special character (@$!%*?&).",
      }),
    confirmPassword: zod
      .string()
      .trim()
      .min(1, { message: "Password confirmation cannot be blank" }),
    key_algorithm: zod
      .string()
      .trim()
      .min(3, { error: "User must select a key algorithm" }),
    public_key: zod
      .string()
      .trim()
      .min(1, { error: "Public_key must be provided" }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type SignUpFormValues = zod.infer<typeof signupSchema>;
export const signUpDefaultValues = {
  user_name: "",
  password: "",
  key_algorithm: "Ed25519",
  public_key: "",
  confirmPassword: "",
} satisfies SignUpFormValues;
