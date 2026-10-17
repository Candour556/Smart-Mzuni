import { Bell } from "lucide-react";

export const EmptyNotices = ({ message = "There are currently no notices to display." }) => {
    return (
        <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-10 text-center transition-colors dark:border-gray-700 dark:bg-gray-900">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800">
                <Bell size={25} className="text-gray-400 dark:text-gray-500" />
            </div>
            <h3 className="font-semibold text-gray-800 dark:text-white">
                No notices available
            </h3>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                {message}
            </p>
        </div>
    );
};

export const formatNoticeDate = (date) => {
    if (!date) {
        return "Recently";
    }
    const parsedDate = new Date(date);
    if (Number.isNaN(parsedDate.getTime())) {
        return "Recently";
    }
    return parsedDate.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
    });
};