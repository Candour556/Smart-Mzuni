import bcrypt from "bcrypt";
import { getDatabase } from "../database/connection.js";
import { createPendingUser, getUserByRegistrationNumber } from "../models/userModel.js";
import { generateVerificationToken, sendVerificationEmail } from "../services/emailService.js";
import { logError } from "../utils/logger.js";

const SALT_ROUNDS = 10;
const INSTITUTIONAL_DOMAIN = "my.mzuni.ac";

async function isRegistrationNumberInRegistry(registrationNumber) {
    const db = await getDatabase();

    try {
        const row = await db.get(`
            SELECT is_active
            FROM MzuniStudentRegistry
            WHERE UPPER(registration_number) = UPPER(?);
        `, registrationNumber);

        return row || null;
    } finally {
        await db.close();
    }
}

async function getStudentRoleId() {
    const db = await getDatabase();

    try {
        const row = await db.get(`
            SELECT role_id
            FROM Roles
            WHERE LOWER(role_name) = 'student';
        `);

        return row ? row.role_id : null;
    } finally {
        await db.close();
    }
}

// REGISTER USER


export async function registerUser(req, res) {
    try {
        const { registration_number, password } = req.body;
        if (!registration_number || !password) {
            return res.status(400).json({
                success: false,
                message: "Registration number and password are required."
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 8 characters."
            });
        }

        const normalizedRegNumber = registration_number.trim().toUpperCase();
        const emailLocalPart = normalizedRegNumber.toLowerCase();
        const email = `${emailLocalPart}@${INSTITUTIONAL_DOMAIN}`;
        const registryEntry = await isRegistrationNumberInRegistry(normalizedRegNumber);

        if (!registryEntry) {
            return res.status(404).json({
                success: false,
                message: "This registration number is not recognized by Mzuni."
            });
        }

        if (!registryEntry.is_active) {
            return res.status(403).json({
                success: false,
                message: "This registration number is not currently active."
            });
        }

        const existingUser = await getUserByRegistrationNumber(normalizedRegNumber);

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "An account with this registration number already exists."
            });
        }

        const roleId = await getStudentRoleId();

        if (!roleId) {
            logError("Student role not found in Roles table", {}, "Missing role_name = 'student'");

            return res.status(500).json({
                success: false,
                message: "Registration is temporarily unavailable. Please try again later."
            });
        }

        const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
        const { token, expiresAt } = generateVerificationToken();

        await createPendingUser(
            normalizedRegNumber,
            passwordHash,
            roleId,
            email,
            token,
            expiresAt
        );

        await sendVerificationEmail(email, normalizedRegNumber, token);

        return res.status(201).json({
            success: true,
            message: "Account created. Please check your institutional email to verify your account.",
            email
        });

    } catch (error) {
        logError("Registration failed", { body: req.body }, error.message);

        return res.status(500).json({
            success: false,
            message: "Registration failed. Please try again later."
        });
    }
}