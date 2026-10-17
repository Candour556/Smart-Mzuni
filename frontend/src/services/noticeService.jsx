import api from "./api";

export const getNotices = async () => {
    const response = await api.get("/notices");

    return response.data;
};

export const getNoticeById = async (noticeId) => {
    const response = await api.get(`/notices/${noticeId}`);

    return response.data;
};

// ==========================================
// CREATE NOTICE
// (direct posting — Administrator, or SRC Member
// for ALL / FACULTY / PROGRAMME targets)
// ==========================================

export const createNotice = async (payload) => {
    const response = await api.post("/notices", payload);

    return response.data;
};

export const downloadNoticeAttachment = async (attachmentId) => {
    const response = await api.get(
        `/notices/attachments/${attachmentId}/download`,
        {
            responseType: "blob",
        }
    );

    const contentDisposition =
        response.headers["content-disposition"];

    let fileName = "attachment";

    if (contentDisposition) {
        const match = contentDisposition.match(
            /filename="?([^"]+)"?/i
        );

        if (match?.[1]) {
            fileName = match[1];
        }
    }

    const blob = new Blob([response.data], {
        type:
            response.headers["content-type"] ||
            "application/octet-stream",
    });

    const url = window.URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;

    document.body.appendChild(link);
    link.click();

    link.remove();
    window.URL.revokeObjectURL(url);
};


export const deleteNotice = async (noticeId) => {
    const response = await api.delete(`/notices/${noticeId}`);

    return response.data;
};

export const toggleNoticePin = async (noticeId) => {
    const response = await api.patch(`/notices/${noticeId}/pin`);

    return response.data;
};



