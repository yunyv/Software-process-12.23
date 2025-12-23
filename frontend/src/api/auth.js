import api from './index';

export const authApi = {
  // 管理员登录
  login: (data) => api.post('/auth/login', data),
  // 读者登录
  readerLogin: (data) => api.post('/auth/reader-login', data),
  // 获取当前用户
  me: () => api.get('/auth/me'),
};

export default authApi;
