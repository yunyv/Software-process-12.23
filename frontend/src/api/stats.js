import api from './index';

export const statsApi = {
  // 概览统计
  overview: () => api.get('/stats/overview'),
  // 分类统计
  categoryStats: () => api.get('/stats/category'),
  // 日期统计
  dateStats: (days) => api.get('/stats/date', { params: { days } }),
  // 热门图书
  hotBooks: (limit) => api.get('/stats/hot-books', { params: { limit } }),
  // 活跃读者
  topReaders: (limit) => api.get('/stats/top-readers', { params: { limit } }),
  // 按图书统计
  bookStats: (bookId) => api.get(`/stats/book/${bookId}`),
};

export default statsApi;
