import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

function randomDate(start, end) {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
}

function addDays(date, days) {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

async function main() {
  console.log('开始初始化数据...');
  console.log('='.repeat(50));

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
  console.log('✓ 管理员账号: admin / admin123');

  // 2. 创建读者类别（5类）
  const categories = [
    { name: '教师', maxBorrowDays: 90, maxRenewTimes: 3, maxBorrowCount: 10, finePerDay: 0.5 },
    { name: '学生', maxBorrowDays: 30, maxRenewTimes: 2, maxBorrowCount: 5, finePerDay: 0.2 },
    { name: '职工', maxBorrowDays: 60, maxRenewTimes: 2, maxBorrowCount: 5, finePerDay: 0.3 },
    { name: '研究生', maxBorrowDays: 60, maxRenewTimes: 3, maxBorrowCount: 8, finePerDay: 0.3 },
    { name: '校友', maxBorrowDays: 30, maxRenewTimes: 1, maxBorrowCount: 3, finePerDay: 0.5 },
  ];

  for (const cat of categories) {
    await prisma.readerCategory.upsert({
      where: { name: cat.name },
      update: {},
      create: cat,
    });
  }
  console.log(`✓ 读者类别: ${categories.map(c => c.name).join('、')}`);

  // 3. 创建存放位置（8个）
  const locations = [
    { name: '主馆一楼', code: 'ML-01', description: '主图书馆一楼大厅' },
    { name: '主馆二楼', code: 'ML-02', description: '主图书馆二楼阅读区' },
    { name: '主馆三楼', code: 'ML-03', description: '主图书馆三楼自习区' },
    { name: '自然科学区', code: 'NS-01', description: '自然科学图书区（物理、化学、生物）' },
    { name: '社会科学区', code: 'SS-01', description: '社会科学图书区（历史、经济、社会）' },
    { name: '文学区', code: 'LIT-01', description: '文学图书区（小说、诗歌、散文）' },
    { name: '艺术区', code: 'ART-01', description: '艺术图书区（美术、音乐、摄影）' },
    { name: '期刊区', code: 'PER-01', description: '期刊、报纸阅览区' },
  ];

  for (const loc of locations) {
    await prisma.location.upsert({
      where: { code: loc.code },
      update: {},
      create: loc,
    });
  }
  console.log(`✓ 存放位置: ${locations.map(l => l.name).join('、')}`);

  // 4. 创建图书（28本，10+类别）
  const books = [
    // 计算机/技术类
    { isbn: '978-7-111-00001-1', title: '程序设计艺术（第1卷）', author: '高德纳', publisher: '机械工业出版社', publishYear: 2002, category: '计算机', description: '计算机程序设计领域的经典著作' },
    { isbn: '978-7-111-00002-8', title: 'JavaScript高级程序设计', author: 'Nicholas C. Zakas', publisher: '人民邮电出版社', publishYear: 2012, category: '计算机', description: '前端开发必备参考书籍' },
    { isbn: '978-7-111-00003-5', title: '数据库系统概论', author: '王珊', publisher: '高等教育出版社', publishYear: 2010, category: '数据库', description: '数据库领域经典教材' },
    { isbn: '978-7-111-00004-2', title: '数据结构与算法分析', author: 'Mark Allen Weiss', publisher: '机械工业出版社', publishYear: 2007, category: '计算机', description: '经典算法教材' },
    { isbn: '978-7-111-00005-9', title: '设计模式', author: 'Erich Gamma', publisher: '中国电力出版社', publishYear: 2007, category: '软件工程', description: '面向对象设计模式经典著作' },
    { isbn: '978-7-111-00006-6', title: '代码整洁之道', author: 'Robert C. Martin', publisher: '人民邮电出版社', publishYear: 2010, category: '软件工程', description: '编写高质量代码的指南' },
    { isbn: '978-7-111-00007-3', title: '重构：改善既有代码的设计', author: 'Martin Fowler', publisher: '人民邮电出版社', publishYear: 2019, category: '软件工程', description: '代码重构经典著作' },
    { isbn: '978-7-111-00008-0', title: '失控：全人类的最终命运', author: '凯文·凯利', publisher: '新星出版社', publishYear: 2010, category: '科技', description: '探讨科技与社会发展的预言之作' },
    { isbn: '978-7-111-00009-7', title: '浪潮之巅', author: '吴军', publisher: '人民邮电出版社', publishYear: 2019, category: '科技', description: '深入剖析科技行业的发展规律' },
    { isbn: '978-7-111-00010-3', title: '计算之魂', author: '吴军', publisher: '人民邮电出版社', publishYear: 2021, category: '计算机', description: '计算机科学精髓的深度解读' },
    // 文学类
    { isbn: '978-7-111-00011-0', title: '百年孤独', author: '加西亚·马尔克斯', publisher: '南海出版公司', publishYear: 2011, category: '文学', description: '魔幻现实主义文学的代表作' },
    { isbn: '978-7-111-00012-7', title: '追风筝的人', author: '卡勒德·胡赛尼', publisher: '上海人民出版社', publishYear: 2006, category: '文学', description: '关于友谊与救赎的感人故事' },
    { isbn: '978-7-111-00013-4', title: '小王子', author: '圣埃克苏佩里', publisher: '人民文学出版社', publishYear: 2003, category: '文学', description: '献给所有曾是孩子的大人' },
    { isbn: '978-7-111-00014-1', title: '活着', author: '余华', publisher: '作家出版社', publishYear: 2012, category: '文学', description: '讲述生命韧性的中国文学经典' },
    { isbn: '978-7-111-00015-8', title: '平凡的世界', author: '路遥', publisher: '北京十月文艺出版社', publishYear: 2009, category: '文学', description: '激励亿万读者的奋斗史诗' },
    // 历史类
    { isbn: '978-7-111-00016-5', title: '人类简史', author: '尤瓦尔·赫拉利', publisher: '中信出版社', publishYear: 2014, category: '历史', description: '从十万年前到未来的认知革命' },
    { isbn: '978-7-111-00017-2', title: '万历十五年', author: '黄仁宇', publisher: '生活·读书·新知三联书店', publishYear: 1997, category: '历史', description: '透视明代政治得失' },
    { isbn: '978-7-111-00018-9', title: '全球通史', author: '斯塔夫里阿诺斯', publisher: '北京大学出版社', publishYear: 2006, category: '历史', description: '从史前到21世纪的世界历史' },
    // 科学类
    { isbn: '978-7-111-00019-6', title: '时间简史', author: '史蒂芬·霍金', publisher: '湖南科学技术出版社', publishYear: 2010, category: '科学', description: '探索宇宙起源与命运的科普经典' },
    { isbn: '978-7-111-00020-2', title: '从一到无穷大', author: '乔治·伽莫夫', publisher: '科学出版社', publishYear: 2002, category: '科学', description: '用数学思维理解世界' },
    { isbn: '978-7-111-00021-9', title: '上帝掷骰子吗', author: '曹天元', publisher: '辽宁教育出版社', publishYear: 2006, category: '科学', description: '量子物理史话的科普读物' },
    // 经济管理类
    { isbn: '978-7-111-00022-6', title: '经济学原理（微观经济学分册）', author: '曼昆', publisher: '北京大学出版社', publishYear: 2015, category: '经济', description: '全球最流行的经济学教材' },
    { isbn: '978-7-111-00023-3', title: '穷爸爸富爸爸', author: '罗伯特·清崎', publisher: '南海出版公司', publishYear: 2011, category: '经济', description: '改变财富观念的投资经典' },
    { isbn: '978-7-111-00024-0', title: '金字塔原理', author: '芭芭拉·明托', publisher: '南海出版公司', publishYear: 2013, category: '管理', description: '思考和表达逻辑的经典训练' },
    // 哲学心理学类
    { isbn: '978-7-111-00025-7', title: '活出生命的意义', author: '维克多·弗兰克尔', publisher: '华夏出版社', publishYear: 2010, category: '心理学', description: '在困境中找到生命的意义' },
    { isbn: '978-7-111-00026-4', title: '自卑与超越', author: '阿尔弗雷德·阿德勒', publisher: '春风文艺出版社', publishYear: 2009, category: '心理学', description: '个体心理学创始人经典之作' },
    { isbn: '978-7-111-00027-1', title: '理想国', author: '柏拉图', publisher: '商务印书馆', publishYear: 1986, category: '哲学', description: '西方哲学史上的里程碑著作' },
    // 医学健康类
    { isbn: '978-7-111-00028-8', title: '人体简史', author: '比尔·布莱森', publisher: '文汇出版社', publishYear: 2020, category: '医学', description: '一部关于人体的百科全书' },
  ];

  const locationIds = await prisma.location.findMany({ select: { id: true, code: true } });
  const createdBooks = [];

  for (const book of books) {
    const createdBook = await prisma.book.upsert({
      where: { isbn: book.isbn },
      update: {},
      create: book,
    });
    createdBooks.push(createdBook);

    // 每本书创建2-4个副本
    const copyCount = Math.floor(Math.random() * 3) + 2;
    for (let i = 0; i < copyCount; i++) {
      const barcode = `BC${book.isbn.replace(/-/g, '').slice(-8)}${String(i + 1).padStart(2, '0')}`;
      const statusOptions = ['AVAILABLE', 'AVAILABLE', 'AVAILABLE', 'BORROWED', 'MAINTENANCE'];
      const status = statusOptions[Math.floor(Math.random() * statusOptions.length)];
      await prisma.bookCopy.upsert({
        where: { barcode },
        update: {},
        create: {
          barcode,
          bookId: createdBook.id,
          locationId: locationIds[i % locationIds.length].id,
          status,
          callNumber: `${book.category[0]}.${1000 + i}`,
        },
      });
    }
  }
  console.log(`✓ 图书: ${books.length}种，共${createdBooks.length * 3}个副本`);

  // 5. 创建读者（18人）
  const studentCat = await prisma.readerCategory.findUnique({ where: { name: '学生' } });
  const teacherCat = await prisma.readerCategory.findUnique({ where: { name: '教师' } });
  const workerCat = await prisma.readerCategory.findUnique({ where: { name: '职工' } });
  const gradCat = await prisma.readerCategory.findUnique({ where: { name: '研究生' } });
  const alumnusCat = await prisma.readerCategory.findUnique({ where: { name: '校友' } });

  const readersData = [
    { cardNumber: 'R2024001', name: '张三', email: 'zhangsan@stu.edu.cn', categoryId: studentCat.id, phone: '13800138001', gender: 'MALE', status: 'ACTIVE' },
    { cardNumber: 'R2024002', name: '李四', email: 'lisi@stu.edu.cn', categoryId: studentCat.id, phone: '13800138002', gender: 'FEMALE', status: 'ACTIVE' },
    { cardNumber: 'R2024003', name: '王五', email: 'wangwu@stu.edu.cn', categoryId: studentCat.id, phone: '13800138003', gender: 'MALE', status: 'ACTIVE' },
    { cardNumber: 'R2024004', name: '赵六', email: 'zhaoliu@stu.edu.cn', categoryId: studentCat.id, phone: '13800138004', gender: 'FEMALE', status: 'ACTIVE' },
    { cardNumber: 'R2024005', name: '陈七', email: 'chenqi@stu.edu.cn', categoryId: studentCat.id, phone: '13800138005', gender: 'MALE', status: 'SUSPENDED' },
    { cardNumber: 'R2024006', name: '周教授', email: 'zhou@edu.cn', categoryId: teacherCat.id, phone: '13900139001', gender: 'MALE', status: 'ACTIVE' },
    { cardNumber: 'R2024007', name: '吴老师', email: 'wu@edu.cn', categoryId: teacherCat.id, phone: '13900139002', gender: 'FEMALE', status: 'ACTIVE' },
    { cardNumber: 'R2024008', name: '郑老师', email: 'zheng@edu.cn', categoryId: teacherCat.id, phone: '13900139003', gender: 'MALE', status: 'ACTIVE' },
    { cardNumber: 'R2024009', name: '冯主任', email: 'feng@edu.cn', categoryId: workerCat.id, phone: '13600136001', gender: 'FEMALE', status: 'ACTIVE' },
    { cardNumber: 'R2024010', name: '楚职员', email: 'chu@edu.cn', categoryId: workerCat.id, phone: '13600136002', gender: 'MALE', status: 'ACTIVE' },
    { cardNumber: 'R2024011', name: '唐研究生', email: 'tang@grad.edu.cn', categoryId: gradCat.id, phone: '13700137001', gender: 'MALE', status: 'ACTIVE' },
    { cardNumber: 'R2024012', name: '林研究生', email: 'lin@grad.edu.cn', categoryId: gradCat.id, phone: '13700137002', gender: 'FEMALE', status: 'ACTIVE' },
    { cardNumber: 'R2024013', name: '韩研究生', email: 'han@grad.edu.cn', categoryId: gradCat.id, phone: '13700137003', gender: 'MALE', status: 'ACTIVE' },
    { cardNumber: 'R2024014', name: '罗研究生', email: 'luo@grad.edu.cn', categoryId: gradCat.id, phone: '13700137004', gender: 'FEMALE', status: 'ACTIVE' },
    { cardNumber: 'R2024015', name: '何校友', email: 'he@alumni.edu.cn', categoryId: alumnusCat.id, phone: '13500135001', gender: 'MALE', status: 'ACTIVE' },
    { cardNumber: 'R2024016', name: '吕校友', email: 'lv@alumni.edu.cn', categoryId: alumnusCat.id, phone: '13500135002', gender: 'FEMALE', status: 'ACTIVE' },
    { cardNumber: 'R2024017', name: '孟校友', email: 'meng@alumni.edu.cn', categoryId: alumnusCat.id, phone: '13500135003', gender: 'MALE', status: 'ACTIVE' },
    { cardNumber: 'R2024018', name: '邱校友', email: 'qiu@alumni.edu.cn', categoryId: alumnusCat.id, phone: '13500135004', gender: 'FEMALE', status: 'SUSPENDED' },
  ];

  const createdReaders = [];
  for (const reader of readersData) {
    const passwordHash = await bcrypt.hash('123456', 10);
    const created = await prisma.reader.upsert({
      where: { cardNumber: reader.cardNumber },
      update: {},
      create: { ...reader, passwordHash },
    });
    createdReaders.push(created);
  }
  console.log(`✓ 读者: ${createdReaders.length}人（密码统一为 123456）`);

  // 6. 创建借阅记录（35条）
  const allBookCopies = await prisma.bookCopy.findMany({
    where: { status: { in: ['BORROWED', 'AVAILABLE'] } },
    include: { book: true },
  });

  const now = new Date();
  const borrowRecords = [];
  let recordIndex = 0;

  // 已归还的记录（20条）
  for (let i = 0; i < 20 && recordIndex < allBookCopies.length; i++) {
    const copy = allBookCopies[recordIndex % allBookCopies.length];
    const reader = createdReaders[i % createdReaders.length];
    const borrowDate = randomDate(new Date(2024, 0, 1), new Date(2024, 9, 1));
    const dueDays = (await prisma.readerCategory.findUnique({ where: { id: reader.categoryId } })).maxBorrowDays;
    const dueDate = addDays(borrowDate, dueDays);
    const returnDate = randomDate(borrowDate, dueDate);
    const fineAmount = returnDate > dueDate ? Math.ceil((returnDate - dueDate) / (1000 * 60 * 60 * 24)) * 0.5 : 0;

    const record = await prisma.borrowRecord.create({
      data: {
        readerId: reader.id,
        bookCopyId: copy.id,
        borrowDate,
        dueDate,
        actualReturnDate: returnDate,
        returnDate,
        renewCount: Math.floor(Math.random() * 3),
        status: 'RETURNED',
        fineAmount,
        finePaid: fineAmount > 0,
      },
    });
    borrowRecords.push(record);
    recordIndex++;
  }

  // 当前借出中的记录（10条）
  for (let i = 0; i < 10 && recordIndex < allBookCopies.length; i++) {
    const copy = allBookCopies[recordIndex % allBookCopies.length];
    const reader = createdReaders[(i + 5) % createdReaders.length];
    const borrowDate = randomDate(new Date(2024, 9, 1), now);
    const dueDays = (await prisma.readerCategory.findUnique({ where: { id: reader.categoryId } })).maxBorrowDays;
    const dueDate = addDays(borrowDate, dueDays);
    const isOverdue = dueDate < now;

    const record = await prisma.borrowRecord.create({
      data: {
        readerId: reader.id,
        bookCopyId: copy.id,
        borrowDate,
        dueDate,
        renewCount: Math.floor(Math.random() * 3),
        status: isOverdue ? 'OVERDUE' : 'BORROWED',
        fineAmount: isOverdue ? Math.ceil((now - dueDate) / (1000 * 60 * 60 * 24)) * 0.3 : 0,
        finePaid: false,
      },
    });
    borrowRecords.push(record);
    recordIndex++;
  }

  // 超期未还的记录（3条）
  for (let i = 0; i < 3 && recordIndex < allBookCopies.length; i++) {
    const copy = allBookCopies[recordIndex % allBookCopies.length];
    const reader = createdReaders[(i + 10) % createdReaders.length];
    const borrowDate = randomDate(new Date(2024, 5, 1), new Date(2024, 7, 1));
    const dueDays = (await prisma.readerCategory.findUnique({ where: { id: reader.categoryId } })).maxBorrowDays;
    const dueDate = addDays(borrowDate, dueDays);
    const overdueDays = Math.ceil((now - dueDate) / (1000 * 60 * 60 * 24));
    const finePerDay = (await prisma.readerCategory.findUnique({ where: { id: reader.categoryId } })).finePerDay;

    const record = await prisma.borrowRecord.create({
      data: {
        readerId: reader.id,
        bookCopyId: copy.id,
        borrowDate,
        dueDate,
        renewCount: Math.floor(Math.random() * 3),
        status: 'OVERDUE',
        fineAmount: overdueDays * finePerDay,
        finePaid: false,
      },
    });
    borrowRecords.push(record);
    recordIndex++;
  }

  // 丢失图书记录（2条）
  const lostCopies = await prisma.bookCopy.findMany({ where: { status: 'LOST' } });
  for (let i = 0; i < 2 && i < lostCopies.length; i++) {
    const copy = lostCopies[i];
    const reader = createdReaders[(i + 15) % createdReaders.length];
    const borrowDate = randomDate(new Date(2024, 3, 1), new Date(2024, 6, 1));

    await prisma.borrowRecord.create({
      data: {
        readerId: reader.id,
        bookCopyId: copy.id,
        borrowDate,
        dueDate: addDays(borrowDate, 30),
        status: 'LOST',
        fineAmount: 50,
        finePaid: false,
        notes: '图书丢失，需赔偿',
      },
    });
  }

  console.log(`✓ 借阅记录: ${borrowRecords.length}条（含归还、借出、超期、丢失状态）`);

  console.log('='.repeat(50));
  console.log('初始化完成！');
  console.log('');
  console.log('【测试账号】');
  console.log('管理员: admin / admin123');
  console.log('读者: R2024001 ~ R2024018 / 123456');
}
main()
  .catch((e) => {
    console.error('初始化失败:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
