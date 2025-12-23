import api from './index';

export const borrowsApi = {
  // 获取借阅记录列表
  list: (params) => api.get('/borrows', { params }),
  // 获取当前读者的借阅记录
  getMyBorrows: (params) => api.get('/borrows/my', { params }),
  // 检查读者状态
  checkStatus: (readerId) => api.get(`/borrows/readers/${readerId}/status`),
  // 借书
  borrow: (data) => api.post('/borrows/borrow', data),
  // 还书
  return: (data) => api.post('/borrows/return', data),
  // 续借
  renew: (id) => api.post(`/borrows/${id}/renew`),
  // 获取超期记录
  getOverdue: () => api.get('/borrows/overdue'),
  // 缴纳罚款
  payFine: (id) => api.post(`/borrows/${id}/pay-fine`),
};

export default borrowsApi;
