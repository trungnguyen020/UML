import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5001/api',
  timeout: 10000,
});

api.interceptors.request.use((config) => {
  try {
    const raw = localStorage.getItem('bxmd_user');
    const user = raw ? JSON.parse(raw) : null;
    const token = localStorage.getItem('bxmd_token');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    if (user?.VaiTro) {
      config.headers['x-user-role'] = user.VaiTro;
    }
  } catch (_) {
    // Ignore malformed localStorage user payload.
  }
  return config;
});

const STATUS_MESSAGES = {
  401: 'Khong duoc uy quyen. Vui long dang nhap lai',
  402: 'Can thanh toan truoc khi tiep tuc',
  404: 'Khong tim thay du lieu hoac endpoint',
  502: 'May chu trung gian gap su co, vui long thu lai',
  503: 'Dich vu tam thoi khong kha dung, vui long thu lai sau',
};

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const serverMessage = error?.response?.data?.error;

    if (status === 401 && typeof window !== 'undefined') {
      window.dispatchEvent(new Event('bxmd-auth-expired'));
    }

    if (!error.response) {
      error.response = {
        status: 0,
        data: {
          success: false,
          statusCode: 0,
          error: 'Khong the ket noi den server',
          details: null,
        },
      };
      return Promise.reject(error);
    }

    error.response.data = {
      ...error.response.data,
      statusCode: status,
      error: serverMessage || STATUS_MESSAGES[status] || 'Thao tac that bai',
    };

    return Promise.reject(error);
  }
);

export const loginApi = async (payload) => {
  const response = await api.post('/auth/login', payload);
  return response.data;
};

export const getXeSapVaoBen = async () => {
  const response = await api.get('/xe-sap-vao-ben');
  return response.data.data || [];
};

export const getXeTrongBen = async () => {
  const response = await api.get('/xe-trong-ben');
  return response.data.data || [];
};

export const getCanhBao = async () => {
  const response = await api.get('/canh-bao');
  return response.data.data || [];
};

export const getThongKeSlot = async () => {
  const response = await api.get('/thong-ke-slot');
  return response.data.data || [];
};

export const getThongKeTheoGio = async () => {
  const response = await api.get('/thong-ke-theo-gio');
  return response.data.data || [];
};

export const capNhatTrangThai = async (id) => {
  const response = await api.put(`/cap-nhat-trang-thai/${id}`);
  return response.data;
};

export const getNhaXe = async () => {
  const response = await api.get('/nha-xe');
  return response.data.data || [];
};

export const createNhaXe = async (payload) => {
  const response = await api.post('/nha-xe', payload);
  return response.data;
};

export const updateNhaXe = async (id, payload) => {
  const response = await api.put(`/nha-xe/${id}`, payload);
  return response.data;
};

export const deleteNhaXe = async (id) => {
  const response = await api.delete(`/nha-xe/${id}`);
  return response.data;
};

export const thanhToanNhaXe = async (id, payload) => {
  const response = await api.put(`/nha-xe/${id}/thanh-toan`, payload);
  return response.data;
};

export const getXeKhach = async () => {
  const response = await api.get('/xe-khach');
  return response.data.data || [];
};

export const createXeKhach = async (payload) => {
  const response = await api.post('/xe-khach', payload);
  return response.data;
};

export const updateXeKhach = async (id, payload) => {
  const response = await api.put(`/xe-khach/${id}`, payload);
  return response.data;
};

export const deleteXeKhach = async (id) => {
  const response = await api.delete(`/xe-khach/${id}`);
  return response.data;
};

export const getTuyenXe = async () => {
  const response = await api.get('/tuyen-xe');
  return response.data.data || [];
};

export const createTuyenXe = async (payload) => {
  const response = await api.post('/tuyen-xe', payload);
  return response.data;
};

export const updateTuyenXe = async (id, payload) => {
  const response = await api.put(`/tuyen-xe/${id}`, payload);
  return response.data;
};

export const deleteTuyenXe = async (id) => {
  const response = await api.delete(`/tuyen-xe/${id}`);
  return response.data;
};

export const getLichTrinh = async () => {
  const response = await api.get('/lich-trinh');
  return response.data.data || [];
};

export const createLichTrinh = async (payload) => {
  const response = await api.post('/lich-trinh', payload);
  return response.data;
};

export const updateLichTrinh = async (id, payload) => {
  const response = await api.put(`/lich-trinh/${id}`, payload);
  return response.data;
};

export const deleteLichTrinh = async (id) => {
  const response = await api.delete(`/lich-trinh/${id}`);
  return response.data;
};

export const getKhuVucBen = async () => {
  const response = await api.get('/khu-vuc-ben');
  return response.data.data || [];
};

export const createKhuVucBen = async (payload) => {
  const response = await api.post('/khu-vuc-ben', payload);
  return response.data;
};

export const updateKhuVucBen = async (id, payload) => {
  const response = await api.put(`/khu-vuc-ben/${id}`, payload);
  return response.data;
};

export const deleteKhuVucBen = async (id) => {
  const response = await api.delete(`/khu-vuc-ben/${id}`);
  return response.data;
};

export const getTaiXe = async () => {
  const response = await api.get('/tai-xe');
  return response.data.data || [];
};

export const getPhuXe = async () => {
  const response = await api.get('/phu-xe');
  return response.data.data || [];
};

export const getNhanSu = async () => {
  const response = await api.get('/nhan-su');
  return response.data.data || [];
};

export const getNhanVien = async () => {
  const response = await api.get('/nhan-vien');
  return response.data.data || [];
};

export const createNhanVien = async (payload) => {
  const response = await api.post('/nhan-vien', payload);
  return response.data;
};

export const updateNhanVien = async (id, payload) => {
  const response = await api.put(`/nhan-vien/${id}`, payload);
  return response.data;
};

export const deleteNhanVien = async (id) => {
  const response = await api.delete(`/nhan-vien/${id}`);
  return response.data;
};

export const createNhanSu = async (payload) => {
  const response = await api.post('/nhan-su', payload);
  return response.data;
};

export const updateNhanSu = async (id, payload) => {
  const response = await api.put(`/nhan-su/${id}`, payload);
  return response.data;
};

export const deleteNhanSu = async (id) => {
  const response = await api.delete(`/nhan-su/${id}`);
  return response.data;
};

export default api;
