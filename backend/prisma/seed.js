import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('开始初始化数据...');

  // 1. 创建管理员
  const adminPassword = await bcrypt.hash('admin123', 10);
  await prisma.admin.upsert({
    where: { username: 'admin' },
    update: {},
    create: {
      username: 'admin',
      email: 'admin@library.com',
      passwordHash: adminPassword,
      name: '系统管理员',
      role: 'ADMIN',
      status: 'ACTIVE',
    },
  });
  console.log('✓ 管理员账号创建成功 (admin/admin123)');

  // 2. 创建读者类别
  const categories = [
    { name: '教师', maxBorrowDays: 90, maxRenewTimes: 3, maxBorrowCount: 10, finePerDay: 0.5 },
    { name: '学生', maxBorrowDays: 30, maxRenewTimes: 2, maxBorrowCount: 5, finePerDay: 0.2 },
    { name: '职工', maxBorrowDays: 60, maxRenewTimes: 2, maxBorrowCount: 5, finePerDay: 0.3 },
  ];

  for (const cat of categories) {
    await prisma.readerCategory.upsert({
      where: { name: cat.name },
      update: {},
      create: cat,
    });
  }
  console.log('✓ 读者类别创建成功');

  // 3. 创建存放位置
  const locations = [
    { name: '主馆一楼', code: 'ML-01', description: '主图书馆一楼' },
    { name: '主馆二楼', code: 'ML-02', description: '主图书馆二楼' },
    { name: '自然科学区', code: 'NS-01', description: '自然科学图书区' },
    { name: '社会科学区', code: 'SS-01', description: '社会科学图书区' },
    { name: '文学区', code: 'LIT-01', description: '文学图书区' },
  ];

  for (const loc of locations) {
    await prisma.location.upsert({
      where: { code: loc.code },
      update: {},
      create: loc,
    });
  }
  console.log('✓ 存放位置创建成功');

  // 4. 创建示例图书
  const books = [
    {
      isbn: '978-7-111-00001-1',
      title: '程序设计艺术',
      author: '高德纳',
      publisher: '机械工业出版社',
      publishYear: 2002,
      category: '计算机',
      description: '计算机程序设计领域的经典著作',
    },
    {
      isbn: '978-7-111-00002-8',
      title: 'JavaScript高级程序设计',
      author: 'Nicholas C. Zakas',
      publisher: '人民邮电出版社',
      publishYear: 2012,
      category: '计算机',
      description: '前端开发必备参考书籍',
    },
    {
      isbn: '978-7-111-00003-5',
      title: '数据库系统概论',
      author: '王珊',
      publisher: '高等教育出版社',
      publishYear: 2010,
      category: '数据库',
      description: '数据库领域经典教材',
    },
    {
      isbn: '978-7-111-00004-2',
      title: '数据结构与算法分析',
      author: 'Mark Allen Weiss',
      publisher: '机械工业出版社',
      publishYear: 2007,
      category: '计算机',
      description: '经典算法教材',
    },
    {
      isbn: '978-7-111-00005-9',
      title: '设计模式',
      author: 'Erich Gamma',
      publisher: '中国电力出版社',
      publishYear: 2007,
      category: '软件工程',
      description: '面向对象设计模式经典著作',
    },
  ];

  for (const book of books) {
    const createdBook = await prisma.book.upsert({
      where: { isbn: book.isbn },
      update: {},
      create: book,
    });

    // 为每本书创建2个副本
    const locationIds = await prisma.location.findMany({ select: { id: true } });

    for (let i = 0; i < 2; i++) {
      const barcode = `${book.isbn.split('-').pop()}-${String(i + 1).padStart(3, '0')}`;
      await prisma.bookCopy.upsert({
        where: { barcode },
        update: {},
        create: {
          barcode,
          bookId: createdBook.id,
          locationId: locationIds[i % locationIds.length].id,
          status: 'AVAILABLE',
          callNumber: `${book.category[0]}.${1000 + i}`,
        },
      });
    }
  }
  console.log('✓ 示例图书创建成功');

  // 5. 创建示例读者
  const studentCategory = await prisma.readerCategory.findUnique({ where: { name: '学生' } });
  const teacherCategory = await prisma.readerCategory.findUnique({ where: { name: '教师' } });

  const readers = [
    { cardNumber: 'R2024001', name: '张三', email: 'zhangsan@example.com', categoryId: studentCategory.id, password: '123456' },
    { cardNumber: 'R2024002', name: '李四', email: 'lisi@example.com', categoryId: studentCategory.id, password: '123456' },
    { cardNumber: 'R2024003', name: '王五', email: 'wangwu@example.com', categoryId: teacherCategory.id, password: '123456' },
  ];

  for (const reader of readers) {
    const passwordHash = await bcrypt.hash(reader.password, 10);
    await prisma.reader.upsert({
      where: { cardNumber: reader.cardNumber },
      update: {},
      create: {
        cardNumber: reader.cardNumber,
        name: reader.name,
        email: reader.email,
        categoryId: reader.categoryId,
        passwordHash,
      },
    });
  }
  console.log('✓ 示例读者创建成功');

  console.log('\n初始化完成！');
  console.log('管理员账号: admin / admin123');
  console.log('读者账号示例: R2024001 / 123456');
}

main()
  .catch((e) => {
    console.error('初始化失败:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
