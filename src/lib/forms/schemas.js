import { z } from "zod";

export const createTutorRequestSchema = z
  .object({
    // Either `studentName` (single string) or first+last pair must be provided.
    studentName: z
      .string({
        required_error: "Student name is required",
      })
      .trim()
      .min(1, "Student name is required")
      .optional(),
    studentFirstName: z
      .string({
        required_error: "First name is required",
      })
      .trim()
      .min(1, "First name is required")
      .optional(),
    studentLastName: z
      .string({
        required_error: "Last name is required",
      })
      .trim()
      .min(1, "Last name is required")
      .optional(),
    studentEmail: z
      .string({
        required_error: "Email address is required",
      })
      .email({ message: "Please provide a valid email" }),
    subject: z
      .string({
        required_error: "Subject is required",
      })
      .min(1, "Subject is required"),

    // Preferred times including after school
    preferredTimes: z.array(z.string()).optional(),
    description: z.string().optional(),
    tutorType: z.enum(["drop", "long-term"]).optional(),
  })
  .refine(
    (data) => {
      if (data.studentName && data.studentName.trim().length > 0) {
        return true;
      }
      return (
        Boolean(data.studentFirstName && data.studentFirstName.trim()) &&
        Boolean(data.studentLastName && data.studentLastName.trim())
      );
    },
    {
      message: "Provide either studentName or both studentFirstName and studentLastName",
      path: ["studentName"],
    }
  );

export const createTutorSchema = z.object({
  studentsName: z
    .string({
      required_error: "Name is required",
    })
    .refine((value) => {
      const nameRegex = /^[A-Za-z]+\s[A-Za-z]+$/;
      return nameRegex.test(value);
    }, "Please enter the full name in the format 'First Last'"),
  studentsEmail: z
    .string({
      required_error: "Email address is required",
    })
    .email({
      message: "Please enter a valid email address",
    }),
  studentsSubjects: z
    .array(z.string({ required_error: "Subject is required" }))
    .min(1, "At least one subject must be selected"),
});

export const createTutorSchemaReal = z.object({
  studentsName: z
    .string({
      required_error: "Name is required",
    })
    .refine((value) => {
      const nameRegex = /^[A-Za-z]+\s[A-Za-z]+$/;
      return nameRegex.test(value);
    }, "Please enter the full name in the format 'First Last'"),
  studentsEmail: z.string({
    required_error: "Email address is required",
  }),
  studentsSubjects: z
    .array(
      z.object({
        value: z.string(),
        label: z.string(),
      })
    )
    .min(1, "At least one subject must be selected"),

  // Gold Block availability
  goldBlockDays: z.array(z.string()).optional(),
});
