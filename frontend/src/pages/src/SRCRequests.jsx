
import { DashboardLayout } from "../../layouts/DashboardLayout";
import { PendingRequestsQueue } from "../../components/admin/PendingNoticesQueue";

export const SRCRequests = () => {
    return (
        <DashboardLayout
            activeLabel="Requests"
            pageTitle="ANNOUNCEMENT REQUESTS"
            pageSubtitle="Review, approve, or reject announcement requests."
        >
            <div className="mt-36">
                <PendingRequestsQueue />
            </div>
        </DashboardLayout>
    );
};

