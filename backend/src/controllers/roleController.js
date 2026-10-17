import {
    getAllRoles,
    getRoleById,
    createRole,
    updateRole,
    deleteRole
} from "../models/roleModel.js";
import { logInfo, logError } from "../utils/logger.js";


// GET ALL ROLES
export async function getRoles(req, res) {
    try {
        const roles = await getAllRoles();

        res.json({
            success: true,
            data: roles
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}


// GET ROLE BY ID
export async function getRole(req, res) {
    try {
        const { id } = req.params;

        const role = await getRoleById(id);

        if (!role) {
            return res.status(404).json({
                success: false,
                message: "Role not found."
            });
        }

        res.json({
            success: true,
            data: role
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}


// CREATE ROLE
export async function addRole(req, res) {
    try {
        const { role_name } = req.body;

        if (!role_name) {
            return res.status(400).json({
                success: false,
                message: "Role name is required."
            });
        }

        const result = await createRole(role_name);
        logInfo("Role created", { role_name, role_id: result.lastID });

        res.status(201).json({
            success: true,
            message: "Role created successfully.",
            role_id: result.lastID
        });

    } catch (error) {
        logError("Error creating role", { role_name }, error.message);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}


// UPDATE ROLE
export async function editRole(req, res) {
    try {
        const { id } = req.params;
        const { role_name } = req.body;

        if (!role_name) {
            return res.status(400).json({
                success: false,
                message: "Role name is required."
            });
        }

        const result = await updateRole(id, role_name);

        if (result.changes === 0) {
            logInfo("Role not found for update", { role_id: id });
            return res.status(404).json({
                success: false,
                message: "Role not found."
            });
        }

        logInfo("Role updated", { role_id: id, role_name });
        res.json({
            success: true,
            message: "Role updated successfully."
        });

    } catch (error) {
        logError("Error updating role", { role_id: id }, error.message);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}


// DELETE ROLE
export async function removeRole(req, res) {
    try {
        const { id } = req.params;

        const result = await deleteRole(id);

        if (result.changes === 0) {
            logInfo("Role not found for delete", { role_id: id });
            return res.status(404).json({
                success: false,
                message: "Role not found."
            });
        }

        logInfo("Role deleted", { role_id: id });
        res.json({
            success: true,
            message: "Role deleted successfully."
        });

    } catch (error) {
        logError("Error deleting role", { role_id: id }, error.message);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}