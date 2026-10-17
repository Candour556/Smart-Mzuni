import {
    addRegistrationNumber,
    getByRegistrationNumber,
    getAll,
    deactivateRegistrationNumber,
    activateRegistrationNumber
} from "../models/mzuniStudentRegistryModel.js";
import {logInfo,logError} from "../utils/logger.js";


// ADD REGISTRATION NUMBER

export async function addRegistryStudent(req, res) {
    try {
        const {
            registration_number
        } = req.body;

        if (!registration_number) {
            return res.status(400).json({
                success: false,
                message: "Registration number is required."
            });
        }

        const existingStudent =
            await getByRegistrationNumber(
                registration_number
            );

        if (existingStudent) {
            return res.status(409).json({
                success: false,
                message: "This registration number is already in the registry."
            });
        }

        const result =
            await addRegistrationNumber(
                registration_number
            );

        logInfo(
            "Mzuni registration number added to registry",
            {
                registration_number,
                registry_id: result.lastID
            }
        );

        return res.status(201).json({
            success: true,
            message: "Registration number added to registry successfully.",
            registry_id: result.lastID
        });

    } catch (error) {

        logError(
            "Error adding registration number to registry",
            {
                registration_number:
                    req.body?.registration_number
            },
            error.message
        );

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
}


// CHECK REGISTRATION NUMBER

export async function checkRegistryStudent(req, res) {
    try {
        const {
            registrationNumber
        } = req.params;

        const student =
            await getByRegistrationNumber(
                registrationNumber
            );

        if (!student) {
            return res.status(404).json({
                success: false,
                message: "Registration number was not found in the Mzuni student registry."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Registration number found in the Mzuni student registry.",
            data: student
        });

    } catch (error) {

        logError(
            "Error checking Mzuni registration number",
            {
                registration_number:
                    req.params?.registrationNumber
            },
            error.message
        );

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
}


// GET ALL REGISTRY STUDENTS

export async function getRegistryStudents(req, res) {
    try {
        const students =
            await getAll();

        return res.status(200).json({
            success: true,
            data: students
        });

    } catch (error) {

        logError(
            "Error getting Mzuni student registry",
            {},
            error.message
        );

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
}


// DEACTIVATE REGISTRATION NUMBER

export async function deactivateRegistryStudent(req, res) {
    try {
        const {
            registrationNumber
        } = req.params;

        const existingStudent =
            await getByRegistrationNumber(
                registrationNumber
            );

        if (!existingStudent) {
            return res.status(404).json({
                success: false,
                message: "Registration number was not found in the Mzuni student registry."
            });
        }

        await deactivateRegistrationNumber(
            registrationNumber
        );

        logInfo(
            "Mzuni registration number deactivated",
            {
                registration_number:
                    existingStudent.registration_number
            }
        );

        return res.status(200).json({
            success: true,
            message: "Registration number deactivated successfully."
        });

    } catch (error) {

        logError(
            "Error deactivating Mzuni registration number",
            {
                registration_number:
                    req.params?.registrationNumber
            },
            error.message
        );

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
}


// ACTIVATE REGISTRATION NUMBER

export async function activateRegistryStudent(req, res) {
    try {
        const {
            registrationNumber
        } = req.params;

        const existingStudent =
            await getByRegistrationNumber(
                registrationNumber
            );

        if (!existingStudent) {
            return res.status(404).json({
                success: false,
                message: "Registration number was not found in the Mzuni student registry."
            });
        }

        await activateRegistrationNumber(
            registrationNumber
        );

        logInfo(
            "Mzuni registration number activated",
            {
                registration_number:
                    existingStudent.registration_number
            }
        );

        return res.status(200).json({
            success: true,
            message: "Registration number activated successfully."
        });

    } catch (error) {

        logError(
            "Error activating Mzuni registration number",
            {
                registration_number:
                    req.params?.registrationNumber
            },
            error.message
        );

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
}