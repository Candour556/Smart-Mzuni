import {
    addRegistrationNumber,
    getByRegistrationNumber,
    getAll,
    deactivateRegistrationNumber,
    activateRegistrationNumber
} from "./src/models/mzuniStudentRegistryModel.js";

async function testRegistryModel() {
    try {
        console.log("\n==========================================");
        console.log("TESTING MZUNI STUDENT REGISTRY MODEL");
        console.log("==========================================\n");


        // ==========================================
        // 1. ADD TEST REGISTRATION NUMBER
        // ==========================================

        console.log("1. Adding test registration number...");

        try {
            const result = await addRegistrationNumber(
                "bict2224"
            );

            console.log(
                "✅ Added successfully:",
                result
            );
        } catch (error) {
            if (
                error.message.includes(
                    "UNIQUE constraint failed"
                )
            ) {
                console.log(
                    "ℹ️ Registration number already exists."
                );
            } else {
                throw error;
            }
        }


        // ==========================================
        // 2. FIND REGISTRATION NUMBER
        // ==========================================

        console.log(
            "\n2. Finding BICT2224..."
        );

        const student =
            await getByRegistrationNumber(
                "bict2224"
            );

        console.log(
            "Result:",
            student
        );


        // ==========================================
        // 3. VERIFY NORMALIZATION
        // ==========================================

        console.log(
            "\n3. Checking normalization..."
        );

        if (
            student &&
            student.registration_number === "BICT2224"
        ) {
            console.log(
                "✅ Normalization works."
            );
        } else {
            console.log(
                "❌ Normalization failed."
            );
        }


        // ==========================================
        // 4. GET ALL REGISTRY RECORDS
        // ==========================================

        console.log(
            "\n4. Getting all registry records..."
        );

        const students = await getAll();

        console.log(
            "Registry:",
            students
        );


        // ==========================================
        // 5. DEACTIVATE
        // ==========================================

        console.log(
            "\n5. Deactivating BICT2224..."
        );

        await deactivateRegistrationNumber(
            "BICT2224"
        );

        const deactivated =
            await getByRegistrationNumber(
                "BICT2224"
            );

        console.log(
            "After deactivation:",
            deactivated
        );


        // ==========================================
        // 6. ACTIVATE AGAIN
        // ==========================================

        console.log(
            "\n6. Activating BICT2224 again..."
        );

        await activateRegistrationNumber(
            "BICT2224"
        );

        const activated =
            await getByRegistrationNumber(
                "BICT2224"
            );

        console.log(
            "After activation:",
            activated
        );


        // ==========================================
        // COMPLETE
        // ==========================================

        console.log(
            "\n=========================================="
        );

        console.log(
            "🎉 REGISTRY MODEL TEST COMPLETED"
        );

        console.log(
            "==========================================\n"
        );

    } catch (error) {
        console.error(
            "\n❌ Registry model test failed:"
        );

        console.error(error);
    }
}

testRegistryModel();