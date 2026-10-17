import { z } from "zod";

export const authSchemas = {
  // ==========================================
  // LOGIN
  // ==========================================

  login: z.object({
    body: z.object({
      registration_number: z
        .string()
        .min(1, "Registration number is required")
        .min(3, "Registration number must be at least 3 characters"),

      password: z
        .string()
        .min(1, "Password is required")
        .min(6, "Password must be at least 6 characters"),
    }),
  }),

  // ==========================================
  // REGISTER
  // ==========================================

  register: z.object({
    body: z.object({
      registration_number: z
        .string()
        .trim()
        .min(3, "Registration number must be at least 3 characters")
        .max(50, "Registration number cannot exceed 50 characters"),

      password: z
        .string()
        .min(8, "Password must be at least 8 characters")
        .max(100, "Password cannot exceed 100 characters"),
    }),
  }),

  // ==========================================
  // VERIFY EMAIL
  // ==========================================

  verifyEmail: z.object({
    query: z.object({
      token: z.string().min(1, "Verification token is required"),
    }),
  }),

  // ==========================================
  // RESEND VERIFICATION
  // ==========================================

  resendVerification: z.object({
    body: z.object({
      registration_number: z
        .string()
        .trim()
        .min(3, "Registration number must be at least 3 characters")
        .max(50, "Registration number cannot exceed 50 characters"),
    }),
  }),

  // ==========================================
  // FORGOT PASSWORD
  // ==========================================

  forgotPassword: z.object({
    body: z.object({
      registration_number: z
        .string()
        .trim()
        .min(3, "Registration number must be at least 3 characters")
        .max(50, "Registration number cannot exceed 50 characters"),
    }),
  }),

  // ==========================================
  // RESET PASSWORD
  // ==========================================

  resetPassword: z.object({
    body: z.object({
      token: z.string().min(1, "Password reset token is required"),

      password: z
        .string()
        .min(8, "Password must be at least 8 characters")
        .max(100, "Password cannot exceed 100 characters"),
    }),
  }),
};

// ==========================================
// ROLE SCHEMAS
// ==========================================

export const roleSchemas = {
  create: z.object({
    body: z.object({
      role_name: z
        .string()
        .min(1, "Role name is required")
        .min(2, "Role name must be at least 2 characters")
        .max(50, "Role name cannot exceed 50 characters"),
    }),
  }),

  update: z.object({
    params: z.object({
      id: z.string().refine((val) => !isNaN(parseInt(val)), "Invalid role ID"),
    }),
    body: z.object({
      role_name: z
        .string()
        .min(1, "Role name is required")
        .min(2, "Role name must be at least 2 characters")
        .max(50, "Role name cannot exceed 50 characters"),
    }),
  }),

  getById: z.object({
    params: z.object({
      id: z.string().refine((val) => !isNaN(parseInt(val)), "Invalid role ID"),
    }),
  }),

  delete: z.object({
    params: z.object({
      id: z.string().refine((val) => !isNaN(parseInt(val)), "Invalid role ID"),
    }),
  }),
};

// ==========================================
// USER SCHEMAS
// ==========================================

export const userSchemas = {
  create: z.object({
    body: z.object({
      registration_number: z
        .string()
        .min(3, "Registration number must be at least 3 characters")
        .max(50, "Registration number cannot exceed 50 characters"),
      password: z
        .string()
        .min(6, "Password must be at least 6 characters")
        .max(100, "Password cannot exceed 100 characters"),
      role_id: z
        .number()
        .int("Role ID must be an integer")
        .positive("Role ID must be positive"),
    }),
  }),

  update: z.object({
    params: z.object({
      id: z.string().refine((val) => !isNaN(parseInt(val)), "Invalid user ID"),
    }),
    body: z.object({
      password: z
        .string()
        .min(6, "Password must be at least 6 characters")
        .max(100, "Password cannot exceed 100 characters")
        .optional(),
      role_id: z
        .number()
        .int("Role ID must be an integer")
        .positive("Role ID must be positive")
        .optional(),
      is_active: z
        .number()
        .refine((val) => val === 0 || val === 1, "is_active must be 0 or 1")
        .optional(),
    }),
  }),

  getById: z.object({
    params: z.object({
      id: z.string().refine((val) => !isNaN(parseInt(val)), "Invalid user ID"),
    }),
  }),

  delete: z.object({
    params: z.object({
      id: z.string().refine((val) => !isNaN(parseInt(val)), "Invalid user ID"),
    }),
  }),
};

// ==========================================
// FACULTY SCHEMAS
// ==========================================

export const facultySchemas = {
  create: z.object({
    body: z.object({
      faculty_name: z
        .string()
        .min(1, "Faculty name is required")
        .min(3, "Faculty name must be at least 3 characters")
        .max(100, "Faculty name cannot exceed 100 characters"),
    }),
  }),

  update: z.object({
    params: z.object({
      id: z
        .string()
        .refine((val) => !isNaN(parseInt(val)), "Invalid faculty ID"),
    }),
    body: z.object({
      faculty_name: z
        .string()
        .min(3, "Faculty name must be at least 3 characters")
        .max(100, "Faculty name cannot exceed 100 characters"),
    }),
  }),

  getById: z.object({
    params: z.object({
      id: z
        .string()
        .refine((val) => !isNaN(parseInt(val)), "Invalid faculty ID"),
    }),
  }),

  delete: z.object({
    params: z.object({
      id: z
        .string()
        .refine((val) => !isNaN(parseInt(val)), "Invalid faculty ID"),
    }),
  }),
};

// ==========================================
// PROGRAMME SCHEMAS
// ==========================================

export const programmeSchemas = {
  create: z.object({
    body: z.object({
      programme_name: z
        .string()
        .min(1, "Programme name is required")
        .min(3, "Programme name must be at least 3 characters")
        .max(100, "Programme name cannot exceed 100 characters"),
      faculty_id: z
        .number()
        .int("Faculty ID must be an integer")
        .positive("Faculty ID must be positive"),
    }),
  }),

  update: z.object({
    params: z.object({
      id: z
        .string()
        .refine((val) => !isNaN(parseInt(val)), "Invalid programme ID"),
    }),
    body: z.object({
      programme_name: z
        .string()
        .min(3, "Programme name must be at least 3 characters")
        .max(100, "Programme name cannot exceed 100 characters")
        .optional(),
      faculty_id: z
        .number()
        .int("Faculty ID must be an integer")
        .positive("Faculty ID must be positive")
        .optional(),
    }),
  }),

  getById: z.object({
    params: z.object({
      id: z
        .string()
        .refine((val) => !isNaN(parseInt(val)), "Invalid programme ID"),
    }),
  }),

  delete: z.object({
    params: z.object({
      id: z
        .string()
        .refine((val) => !isNaN(parseInt(val)), "Invalid programme ID"),
    }),
  }),
};

// ==========================================
// STUDENT SCHEMAS
// ==========================================

export const studentSchemas = {
  create: z.object({
    body: z.object({
      user_id: z
        .number()
        .int("User ID must be an integer")
        .positive("User ID must be positive"),

      programme_id: z
        .number()
        .int("Programme ID must be an integer")
        .positive("Programme ID must be positive"),

      year_of_study: z
        .number()
        .int("Year of study must be an integer")
        .positive("Year of study must be positive"),
    }),
  }),

  createMyProfile: z.object({
    body: z.object({
      programme_id: z
        .number()
        .int("Programme ID must be an integer")
        .positive("Programme ID must be positive"),

      year_of_study: z
        .number()
        .int("Year of study must be an integer")
        .positive("Year of study must be positive")
        .max(10, "Year of study cannot exceed 10"),
    }),
  }),

  update: z.object({
    params: z.object({
      id: z
        .string()
        .refine((val) => !isNaN(parseInt(val)), "Invalid student ID"),
    }),

    body: z.object({
      programme_id: z
        .number()
        .int("Programme ID must be an integer")
        .positive("Programme ID must be positive")
        .optional(),

      year_of_study: z
        .number()
        .int("Year of study must be an integer")
        .positive("Year of study must be positive")
        .optional(),
    }),
  }),

  getById: z.object({
    params: z.object({
      id: z
        .string()
        .refine((val) => !isNaN(parseInt(val)), "Invalid student ID"),
    }),
  }),

  getByUserId: z.object({
    params: z.object({
      userId: z
        .string()
        .refine((val) => !isNaN(parseInt(val)), "Invalid user ID"),
    }),
  }),

  getByRegistration: z.object({
    params: z.object({
      registrationNumber: z
        .string()
        .min(3, "Registration number must be at least 3 characters"),
    }),
  }),
};

// ==========================================
// MZUNI STUDENT REGISTRY SCHEMAS
// ==========================================

export const mzuniStudentRegistrySchemas = {
  create: z.object({
    body: z.object({
      registration_number: z
        .string()
        .trim()
        .min(3, "Registration number must be at least 3 characters")
        .max(50, "Registration number cannot exceed 50 characters"),
    }),
  }),

  getByRegistration: z.object({
    params: z.object({
      registrationNumber: z
        .string()
        .trim()
        .min(3, "Registration number must be at least 3 characters")
        .max(50, "Registration number cannot exceed 50 characters"),
    }),
  }),
};

// ==========================================
// CLASS SCHEMAS
// ==========================================

export const classSchemas = {
  create: z.object({
    body: z.object({
      class_name: z
        .string()
        .min(1, "Class name is required")
        .max(50, "Class name cannot exceed 50 characters"),
      programme_id: z
        .number()
        .int("Programme ID must be an integer")
        .positive("Programme ID must be positive"),
      year_of_study: z
        .number()
        .int("Year of study must be an integer")
        .positive("Year of study must be positive")
        .min(1, "Year of study must be at least 1")
        .max(10, "Year of study cannot exceed 10"),
    }),
  }),

  update: z.object({
    params: z.object({
      id: z.string().refine((val) => !isNaN(parseInt(val)), "Invalid class ID"),
    }),
    body: z.object({
      class_name: z
        .string()
        .min(1, "Class name is required")
        .max(50, "Class name cannot exceed 50 characters")
        .optional(),
      programme_id: z
        .number()
        .int("Programme ID must be an integer")
        .positive("Programme ID must be positive")
        .optional(),
      year_of_study: z
        .number()
        .int("Year of study must be an integer")
        .positive("Year of study must be positive")
        .min(1, "Year of study must be at least 1")
        .max(10, "Year of study cannot exceed 10")
        .optional(),
    }),
  }),

  getById: z.object({
    params: z.object({
      id: z.string().refine((val) => !isNaN(parseInt(val)), "Invalid class ID"),
    }),
  }),

  getByProgramme: z.object({
    params: z.object({
      programmeId: z
        .string()
        .refine((val) => !isNaN(parseInt(val)), "Invalid programme ID"),
    }),
  }),
};

// ==========================================
// NOTICE SCHEMAS
// ==========================================

export const noticeSchemas = {
  create: z.object({
    body: z
      .object({
        title: z
          .string()
          .min(1, "Title is required")
          .max(200, "Title cannot exceed 200 characters"),
        content: z
          .string()
          .min(1, "Content is required")
          .max(5000, "Content cannot exceed 5000 characters"),
        target_type: z
          .enum(["ALL", "FACULTY", "PROGRAMME", "CLASS"])
          .default("ALL"),
        faculty_id: z
          .number()
          .int("Faculty ID must be an integer")
          .positive("Faculty ID must be positive")
          .optional(),
        programme_id: z
          .number()
          .int("Programme ID must be an integer")
          .positive("Programme ID must be positive")
          .optional(),
        class_id: z
          .number()
          .int("Class ID must be an integer")
          .positive("Class ID must be positive")
          .optional(),
        is_published: z
          .number()
          .refine(
            (val) => val === 0 || val === 1,
            "is_published must be 0 or 1",
          )
          .optional()
          .default(1),
        is_pinned: z
          .number()
          .refine((val) => val === 0 || val === 1, "is_pinned must be 0 or 1")
          .optional()
          .default(0),
        expires_at: z.string().datetime().optional(),
      })
      .refine(
        (data) => {
          if (data.target_type === "FACULTY" && !data.faculty_id) return false;
          if (data.target_type === "PROGRAMME" && !data.programme_id)
            return false;
          if (data.target_type === "CLASS" && !data.class_id) return false;
          return true;
        },
        { message: "Missing required target ID for the selected target type" },
      ),
  }),

  update: z.object({
    params: z.object({
      id: z
        .string()
        .refine((val) => !isNaN(parseInt(val)), "Invalid notice ID"),
    }),
    body: z.object({
      title: z
        .string()
        .min(1, "Title is required")
        .max(200, "Title cannot exceed 200 characters")
        .optional(),
      content: z
        .string()
        .min(1, "Content is required")
        .max(5000, "Content cannot exceed 5000 characters")
        .optional(),
      is_published: z
        .number()
        .refine((val) => val === 0 || val === 1, "is_published must be 0 or 1")
        .optional(),
      is_pinned: z
        .number()
        .refine((val) => val === 0 || val === 1, "is_pinned must be 0 or 1")
        .optional(),
      expires_at: z.string().datetime().optional(),
    }),
  }),

  getById: z.object({
    params: z.object({
      id: z
        .string()
        .refine((val) => !isNaN(parseInt(val)), "Invalid notice ID"),
    }),
  }),
};

// ==========================================
// ANNOUNCEMENT REQUEST SCHEMAS
// ==========================================

export const announcementSchemas = {
  create: z.object({
    body: z
      .object({
        title: z
          .string()
          .min(1, "Title is required")
          .max(200, "Title cannot exceed 200 characters"),
        content: z
          .string()
          .min(1, "Content is required")
          .max(5000, "Content cannot exceed 5000 characters"),
        target_type: z
          .enum(["ALL", "FACULTY", "PROGRAMME", "CLASS"])
          .default("ALL"),
        faculty_id: z
          .number()
          .int("Faculty ID must be an integer")
          .positive("Faculty ID must be positive")
          .optional(),
        programme_id: z
          .number()
          .int("Programme ID must be an integer")
          .positive("Programme ID must be positive")
          .optional(),
        class_id: z
          .number()
          .int("Class ID must be an integer")
          .positive("Class ID must be positive")
          .optional(),
      })
      .refine(
        (data) => {
          if (data.target_type === "FACULTY" && !data.faculty_id) return false;
          if (data.target_type === "PROGRAMME" && !data.programme_id)
            return false;
          if (data.target_type === "CLASS" && !data.class_id) return false;
          return true;
        },
        { message: "Missing required target ID for the selected target type" },
      ),
  }),

  approve: z.object({
    params: z.object({
      id: z
        .string()
        .refine((val) => !isNaN(parseInt(val)), "Invalid request ID"),
    }),
  }),

  reject: z.object({
    params: z.object({
      id: z
        .string()
        .refine((val) => !isNaN(parseInt(val)), "Invalid request ID"),
    }),
    body: z.object({
      rejection_reason: z
        .string()
        .min(1, "Rejection reason is required")
        .max(500, "Rejection reason cannot exceed 500 characters"),
    }),
  }),

  getById: z.object({
    params: z.object({
      id: z
        .string()
        .refine((val) => !isNaN(parseInt(val)), "Invalid request ID"),
    }),
  }),
};

// ==========================================
// LEADERSHIP SCHEMAS
// ==========================================

export const leadershipSchemas = {
  create: z.object({
    body: z.object({
      student_id: z
        .number()
        .int("Student ID must be an integer")
        .positive("Student ID must be positive"),
      position_id: z
        .number()
        .int("Position ID must be an integer")
        .positive("Position ID must be positive"),
      class_id: z
        .number()
        .int("Class ID must be an integer")
        .positive("Class ID must be positive")
        .nullable()
        .optional(),
    }),
  }),

  getById: z.object({
    params: z.object({
      id: z
        .string()
        .refine((val) => !isNaN(parseInt(val)), "Invalid leadership ID"),
    }),
  }),
};
