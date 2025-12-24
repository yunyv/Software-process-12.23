import api from './index';

export const readersApi = {
  // 获取读者列表
  list: (params) => api.get('/readers', { params }),
  // 获取单本读者
  get: (id) => api.get(`/readers/${id}`),
  // 创建读者
  create: (data) => api.post('/readers', data),
  // 更新读者
  update: (id, data) => api.put(`/readers/${id}`, data),
  // 删除读者
  delete: (id) => api.delete(`/readers/${id}`),
  // 重置密码
  resetPassword: (id, data) => api.post(`/readers/${id}/reset-password`, data),
  // 获取读者类别
  getCategories: () => api.get('/readers/categories'),
  // 创建类别
  createCategory: (data) => api.post('/readers/categories', data),
  // 更新类别
  updateCategory: (id, data) => api.put(`/readers/categories/${id}`, data),
  // 删除类别
  deleteCategory: (id) => api.delete(`/readers/categories/${id}`),
  // 导入 Excel
  importExcel: (formData) => api.post('/readers/import', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
};

export default readersApi;
