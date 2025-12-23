import api from './index';

export const booksApi = {
  // 获取图书列表
  list: (params) => api.get('/books', { params }),
  // 获取单本图书
  get: (id) => api.get(`/books/${id}`),
  // 创建图书
  create: (data) => api.post('/books', data),
  // 更新图书
  update: (id, data) => api.put(`/books/${id}`, data),
  // 删除图书
  delete: (id) => api.delete(`/books/${id}`),
  // 添加副本
  addCopy: (bookId, data) => api.post(`/books/${bookId}/copies`, data),
  // 删除副本
  deleteCopy: (bookId, copyId) => api.delete(`/books/${bookId}/copies/${copyId}`),
  // 获取图书副本
  getCopies: (bookId, status) => api.get(`/books/${bookId}/copies`, { params: { status } }),
  // 获取分类
  getCategories: () => api.get('/books/categories'),
  // 搜索图书
  search: (params) => {
    const { search, ...rest } = params;
    return api.get('/books/search', { params: { q: search, ...rest } });
  },
};

export default booksApi;
