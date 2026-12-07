import { PrismaClient, CategoryType, PublishStatus, IntegrationProvider, ConnectionStatus } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const MODULES = [
  { key: "dashboard", vi: "Bảng điều khiển", en: "Dashboard" },
  { key: "products", vi: "Sản phẩm", en: "Products" },
  { key: "posts", vi: "Bài viết", en: "Posts" },
  { key: "pages", vi: "Trang tĩnh", en: "Pages" },
  { key: "services", vi: "Dịch vụ", en: "Services" },
  { key: "categories", vi: "Danh mục", en: "Categories" },
  { key: "forms", vi: "Biểu mẫu & Leads", en: "Forms & Leads" },
  { key: "users", vi: "Người dùng", en: "Users" },
  { key: "roles", vi: "Vai trò & Phân quyền", en: "Roles & Permissions" },
  { key: "seo", vi: "SEO & GEO", en: "SEO & GEO" },
  { key: "integrations", vi: "Tích hợp Google", en: "Google Integrations" },
  { key: "settings", vi: "Cài đặt hệ thống", en: "Site Settings" },
];

const ACTIONS = [
  { key: "view", vi: "Xem", en: "View" },
  { key: "create", vi: "Tạo mới", en: "Create" },
  { key: "edit", vi: "Chỉnh sửa", en: "Edit" },
  { key: "delete", vi: "Xóa", en: "Delete" },
];

async function main() {
  console.log("Seeding Quà Tặng Thịnh Vượng CMS (MySQL)...");

  // 1. Permissions
  const allPermissions: { id: number; code: string }[] = [];
  for (const mod of MODULES) {
    for (const act of ACTIONS) {
      const code = `${mod.key}.${act.key}`;
      const perm = await prisma.permission.upsert({
        where: { code },
        update: {
          labelVi: `${act.vi} ${mod.vi}`,
          labelEn: `${act.en} ${mod.en}`,
        },
        create: {
          module: mod.key,
          action: act.key,
          code,
          labelVi: `${act.vi} ${mod.vi}`,
          labelEn: `${act.en} ${mod.en}`,
        },
      });
      allPermissions.push({ id: perm.id, code: perm.code });
    }
  }

  // 2. Roles
  const superAdminRole = await prisma.role.upsert({
    where: { code: "super_admin" },
    update: {},
    create: {
      code: "super_admin",
      nameVi: "Quản trị viên cao nhất",
      nameEn: "Super Administrator",
      description: "Full access to all CMS modules, settings, users, and Google integrations.",
      isSystem: true,
    },
  });

  const editorRole = await prisma.role.upsert({
    where: { code: "editor" },
    update: {},
    create: {
      code: "editor",
      nameVi: "Biên tập nội dung",
      nameEn: "Content Editor",
      description: "Manage products, posts, pages, services, categories, and SEO/GEO.",
      isSystem: true,
    },
  });

  const salesRole = await prisma.role.upsert({
    where: { code: "sales" },
    update: {},
    create: {
      code: "sales",
      nameVi: "Chuyên viên Tư vấn B2B",
      nameEn: "B2B Sales Specialist",
      description: "View dashboard and manage form submissions & B2B leads.",
      isSystem: true,
    },
  });

  // Assign all permissions to super_admin
  for (const p of allPermissions) {
    await prisma.rolePermission.upsert({
      where: { roleId_permissionId: { roleId: superAdminRole.id, permissionId: p.id } },
      update: {},
      create: { roleId: superAdminRole.id, permissionId: p.id },
    });
  }

  // Assign editor permissions
  const editorModules = ["dashboard", "products", "posts", "pages", "services", "categories", "seo"];
  for (const p of allPermissions) {
    const mod = p.code.split(".")[0];
    if (editorModules.includes(mod)) {
      await prisma.rolePermission.upsert({
        where: { roleId_permissionId: { roleId: editorRole.id, permissionId: p.id } },
        update: {},
        create: { roleId: editorRole.id, permissionId: p.id },
      });
    }
  }

  // Assign sales permissions
  for (const p of allPermissions) {
    if (p.code === "dashboard.view" || p.code.startsWith("forms.")) {
      await prisma.rolePermission.upsert({
        where: { roleId_permissionId: { roleId: salesRole.id, permissionId: p.id } },
        update: {},
        create: { roleId: salesRole.id, permissionId: p.id },
      });
    }
  }

  // 3. Super Admin User (from .env)
  const adminEmail = process.env.SEED_ADMIN_EMAIL || "admin@quatangthinhvuong.vn";
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || "ChangeMe@2026!";
  const adminName = process.env.SEED_ADMIN_NAME || "Quản trị viên Hệ thống";
  const passwordHash = await bcrypt.hash(adminPassword, 12);

  const adminUser = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      passwordHash,
      fullName: adminName,
      roleId: superAdminRole.id,
      isActive: true,
    },
  });

  // 4. Categories (Product Collections, Post Categories, Service Categories)
  const productCollections = [
    { slug: "khong-tuoc-minh", nameVi: "Khổng Tước Minh", nameEn: "Peacock Splendor", sortOrder: 1 },
    { slug: "loc-duong-phuc-truong", nameVi: "Lộc Dương Phúc Trường", nameEn: "Prosperity & Longevity", sortOrder: 2 },
    { slug: "xuan-nhu-y", nameVi: "Xuân Như Ý", nameEn: "Auspicious Spring", sortOrder: 3 },
    { slug: "tet-dac-loc", nameVi: "Tết Đắc Lộc", nameEn: "Abundant Fortune Tet", sortOrder: 4 },
    { slug: "khuc-xuan-ca", nameVi: "Khúc Xuân Ca", nameEn: "Spring Melody", sortOrder: 5 },
    { slug: "xuan-hoa-ca", nameVi: "Xuân Hòa Ca", nameEn: "Spring Harmony", sortOrder: 6 },
  ];

  const categoryMap: Record<string, number> = {};
  for (const c of productCollections) {
    const cat = await prisma.category.upsert({
      where: { slug: c.slug },
      update: {},
      create: {
        type: CategoryType.PRODUCT,
        slug: c.slug,
        nameVi: c.nameVi,
        nameEn: c.nameEn,
        sortOrder: c.sortOrder,
        isActive: true,
      },
    });
    categoryMap[c.slug] = cat.id;
  }

  const postCategories = [
    { slug: "xu-huong-qua-tet", nameVi: "Xu Hướng Quà Tết", nameEn: "Tet Gift Trends", sortOrder: 1 },
    { slug: "tu-van-b2b", nameVi: "Tư Vấn B2B", nameEn: "B2B Advisory", sortOrder: 2 },
    { slug: "giai-phap-in-an", nameVi: "Giải Pháp In Ấn", nameEn: "Branding & Print", sortOrder: 3 },
  ];

  for (const c of postCategories) {
    const cat = await prisma.category.upsert({
      where: { slug: c.slug },
      update: {},
      create: {
        type: CategoryType.POST,
        slug: c.slug,
        nameVi: c.nameVi,
        nameEn: c.nameEn,
        sortOrder: c.sortOrder,
        isActive: true,
      },
    });
    categoryMap[c.slug] = cat.id;
  }

  const serviceCat = await prisma.category.upsert({
    where: { slug: "dich-vu-doanh-nghiep" },
    update: {},
    create: {
      type: CategoryType.SERVICE,
      slug: "dich-vu-doanh-nghiep",
      nameVi: "Dịch Vụ Doanh Nghiệp B2B",
      nameEn: "Corporate B2B Services",
      sortOrder: 1,
      isActive: true,
    },
  });

  // 5. Products (8 Gift Boxes from index.html)
  const productsSeed = [
    {
      slug: "khong-tuoc-minh-mini",
      collectionKey: "khong-tuoc-minh",
      comboCode: "COMBO 3 - 104",
      nameVi: "Khổng Tước Minh (mini)",
      nameEn: "Peacock Splendor (Mini)",
      shortNameVi: "Khổng Tước Minh",
      shortNameEn: "Peacock Splendor",
      price: 580000,
      jarSpecVi: "3 Hũ Thiếc + Vang Đỏ",
      jarSpecEn: "3 Tin Jars + Red Wine",
      designDescVi: "Hộp đỏ son họa tiết đôi chim Khổng Tước lam ngọc & ánh kim, đi kèm túi xách đồng bộ sang trọng.",
      designDescEn: "Vermilion luxury gift box featuring turquoise & gold peacock motifs with matching fine-art tote bag.",
      itemsVi: ["Sợi Gà Sấy Lá Chanh Hũ Thiếc 100g", "Đậu Hà Lan Tỏi Ớt Hũ Thiếc 150g", "Mứt Gừng Sấy Dẻo Hũ Thiếc 100g", "Rượu Vang Đỏ Molino"],
      itemsEn: ["Lime-Leaf Crispy Chicken Floss Tin 100g", "Chili Garlic Green Peas Tin 150g", "Candied Ginger Slices Tin 100g", "Molino Red Wine"],
      heroBg: "#8B1E24",
      accentColor: "#3B82F6",
      themeKey: "peacock-red",
      answerCapsuleVi: "Hộp quà Tết Khổng Tước Minh (mini) giá 580.000 VNĐ gồm 3 hũ thiếc đặc sản và 1 chai rượu vang đỏ Molino, thiết kế vỏ đỏ son ép kim kèm túi đồng bộ, phù hợp biếu tặng đối tác doanh nghiệp.",
      answerCapsuleEn: "Peacock Splendor (Mini) corporate Tet gift box priced at 580,000 VND includes 3 specialty tin jars and Molino red wine in a vermilion foil-stamped box with matching tote bag.",
      sortOrder: 1,
    },
    {
      slug: "loc-duong-phuc-truong-mini",
      collectionKey: "loc-duong-phuc-truong",
      comboCode: "COMBO 1 - 106",
      nameVi: "Lộc Dương Phúc Trường (mini)",
      nameEn: "Prosperity & Longevity (Mini)",
      shortNameVi: "Lộc Dương Phúc Trường",
      shortNameEn: "Prosperity & Longevity",
      price: 490000,
      jarSpecVi: "3 Hũ Nhựa + Rượu Mơ",
      jarSpecEn: "3 Specialty Jars + Apricot Wine",
      designDescVi: "Thiết kế nắp cắt uốn lượn nghệ thuật tông xanh cổ vịt trầm, ép kim hình tượng song dương và trúc lâm.",
      designDescEn: "Sculpted wave-cut lid in deep emerald teal with gold-foiled twin rams and bamboo grove artwork.",
      itemsVi: ["Mứt Gừng Sấy Dẻo Hũ Nhựa 100g", "Đậu Hà Lan Tỏi Ớt Hũ Nhựa 150g", "Hồng Táo Tân Cương Sấy Dẻo Hũ Nhựa 100g", "Rượu mơ Bách Hương Phú Quý"],
      itemsEn: ["Soft Dried Ginger 100g", "Chili Garlic Green Peas 150g", "Xinjiang Red Jujubes 100g", "Bach Huong Phu Quy Apricot Wine"],
      heroBg: "#12413C",
      accentColor: "#D4AF37",
      themeKey: "emerald-goat",
      answerCapsuleVi: "Lộc Dương Phúc Trường (mini) có mức giá 490.000 VNĐ gồm 3 hũ đặc sản sấy dẻo và rượu mơ Bách Hương Phú Quý trong vỏ hộp xanh cổ vịt nắp cắt nghệ thuật, tối ưu cho ngân sách dưới 500K.",
      answerCapsuleEn: "Prosperity & Longevity (Mini) at 490,000 VND pairs 3 dried delicacies with traditional apricot wine inside an emerald sculpted gift box, ideal for corporate budgets under 500K VND.",
      sortOrder: 2,
    },
    {
      slug: "xuan-nhu-y",
      collectionKey: "xuan-nhu-y",
      comboCode: "COMBO 1 - 171",
      nameVi: "Xuân Như Ý",
      nameEn: "Auspicious Spring",
      shortNameVi: "Xuân Như Ý",
      shortNameEn: "Auspicious Spring",
      price: 740000,
      jarSpecVi: "3 Hũ + 3 Hộp + Rượu Mơ",
      jarSpecEn: "3 Jars + 3 Boxes + Apricot Wine",
      designDescVi: "Hộp cỡ lớn sắc xanh coban hoàng gia rực rỡ sắc hoa xuân và linh vật cát tường, khay chia 7 ngăn đầy đặn.",
      designDescEn: "Large royal cobalt-blue box adorned with spring blossoms and auspicious motifs, holding a full 7-item tray.",
      itemsVi: ["Mứt Gừng Sấy Dẻo Hũ Nhựa 100g", "Hồng Táo Tân Cương Sấy Dẻo Hũ Nhựa 100g", "Đậu Hà Lan Tỏi Ớt Hũ Nhựa 150g", "Cà Phê Hoà Tan 3in1 Gourmet", "Oolong Tea", "Xoài Cao Nguyên Sấy Dẻo", "Rượu Mơ Bách Hương Phú Quý"],
      itemsEn: ["Soft Dried Ginger 100g", "Xinjiang Red Jujubes 100g", "Chili Garlic Green Peas 150g", "Gourmet 3-in-1 Coffee", "Oolong Tea", "Highland Soft Dried Mango", "Bach Huong Phu Quy Apricot Wine"],
      heroBg: "#17376E",
      accentColor: "#F59E0B",
      themeKey: "cobalt-spring",
      answerCapsuleVi: "Hộp quà đại Xuân Như Ý giá 740.000 VNĐ gồm 7 tặng phẩm trà Oolong, cà phê Gourmet, xoài sấy, đặc sản và rượu mơ trong thiết kế xanh coban hoàng gia sang trọng.",
      answerCapsuleEn: "Auspicious Spring large corporate gift box at 740,000 VND features 7 curated items including Oolong tea, Gourmet coffee, dried mango, and apricot wine in royal cobalt packaging.",
      sortOrder: 3,
    },
    {
      slug: "tet-dac-loc-mini",
      collectionKey: "tet-dac-loc",
      comboCode: "COMBO 1 - 106",
      nameVi: "Tết Đắc Lộc (mini)",
      nameEn: "Abundant Fortune Tet (Mini)",
      shortNameVi: "Tết Đắc Lộc (mini)",
      shortNameEn: "Abundant Fortune (Mini)",
      price: 470000,
      jarSpecVi: "3 Hũ Nhựa + Rượu Mơ",
      jarSpecEn: "3 Specialty Jars + Apricot Wine",
      designDescVi: "Vỏ hộp đỏ thẫm dập nổi họa tiết sóng mây và linh vật ánh kim tinh xảo, tối ưu ngân sách biếu tặng.",
      designDescEn: "Deep crimson embossed box with golden clouds and festive emblems, crafted for budget-efficient corporate gifting.",
      itemsVi: ["Mứt Gừng Sấy Dẻo Hũ Nhựa 100g", "Đậu Hà Lan Tỏi Ớt Hũ Nhựa 150g", "Hồng Táo Tân Cương Sấy Dẻo Hũ Nhựa 100g", "Rượu Mơ Bách Hương Phú Quý"],
      itemsEn: ["Soft Dried Ginger 100g", "Chili Garlic Green Peas 150g", "Xinjiang Red Jujubes 100g", "Bach Huong Phu Quy Apricot Wine"],
      heroBg: "#7C1A20",
      accentColor: "#E5C168",
      themeKey: "crimson-relief",
      answerCapsuleVi: "Tết Đắc Lộc (mini) giá 470.000 VNĐ là giải pháp quà Tết doanh nghiệp tiết kiệm nhất cho khối nhân sự, gồm 4 tặng phẩm đặc sản kèm túi xách giấy mỹ thuật đồng bộ.",
      answerCapsuleEn: "Abundant Fortune Tet (Mini) at 470,000 VND is the most cost-effective staff gifting set with 4 curated specialties and a matching fine-art tote bag.",
      sortOrder: 4,
    },
    {
      slug: "khuc-xuan-ca-combo-1",
      collectionKey: "khuc-xuan-ca",
      comboCode: "COMBO 1 - 106",
      nameVi: "Khúc Xuân Ca (mini) — Combo 1",
      nameEn: "Spring Melody (Mini) — Combo 1",
      shortNameVi: "Khúc Xuân Ca (C1)",
      shortNameEn: "Spring Melody (C1)",
      price: 480000,
      jarSpecVi: "3 Hũ Nhựa + Rượu Mơ",
      jarSpecEn: "3 Specialty Jars + Apricot Wine",
      designDescVi: "Họa tiết lễ hội rộn ràng với lân sư rồng, đèn lồng và lầu son trên nền xanh tím đương đại.",
      designDescEn: "Vibrant festive illustration of lion dances, lanterns, and pavilions on a contemporary indigo backdrop.",
      itemsVi: ["Mứt Gừng Sấy Dẻo Hũ Nhựa 100g", "Đậu Hà Lan Tỏi Ớt Hũ Nhựa 150g", "Hồng Táo Tân Cương Sấy Dẻo Hũ Nhựa 100g", "Rượu Mơ Bách Hương Phú Quý"],
      itemsEn: ["Soft Dried Ginger 100g", "Chili Garlic Green Peas 150g", "Xinjiang Red Jujubes 100g", "Bach Huong Phu Quy Apricot Wine"],
      heroBg: "#27296D",
      accentColor: "#EC4899",
      themeKey: "festive-lion",
      answerCapsuleVi: "Khúc Xuân Ca (mini) Combo 1 giá 480.000 VNĐ mang phong cách lễ hội trẻ trung với 3 hũ đặc sản sấy dẻo và rượu mơ, phù hợp doanh nghiệp công nghệ và nhân sự trẻ.",
      answerCapsuleEn: "Spring Melody (Mini) Combo 1 at 480,000 VND brings festive contemporary packaging with 3 dried specialties and apricot wine.",
      sortOrder: 5,
    },
    {
      slug: "xuan-hoa-ca",
      collectionKey: "xuan-hoa-ca",
      comboCode: "COMBO 3 - 172",
      nameVi: "Xuân Hòa Ca",
      nameEn: "Spring Harmony (VIP)",
      shortNameVi: "Xuân Hòa Ca",
      shortNameEn: "Spring Harmony",
      price: 830000,
      jarSpecVi: "6 Hũ + Bánh Thiếc + Socola",
      jarSpecEn: "6 Jars + Tin Biscuits + Chocolate",
      designDescVi: "Phiên bản cao cấp nhất bộ sưu tập với 8 tặng phẩm phong phú, khung viền chàm cổ điển bao quanh nền đỏ rượu vang.",
      designDescEn: "Flagship VIP edition with 8 lavish treats, classic indigo filigree border framing a rich burgundy wine surface.",
      itemsVi: ["Bánh hỗn hợp Goody Classic hộp thiếc 147g", "Socola hỗn hợp Nurello hiệu Lale", "Đậu Hà Lan Tỏi Ớt Hũ Nhựa 150g", "Ô Mai Mận Xào Hũ Nhựa 150g", "Xoài Sấy Dẻo Nguyên Vị Hũ Nhựa 150g", "Hồng Táo Tân Cương Sấy Dẻo Hũ Nhựa 100g", "Mứt Gừng Sấy Dẻo Hũ Nhựa 100g", "Sợi Gà Sấy Lá Chanh Hũ Nhựa"],
      itemsEn: ["Goody Classic Assorted Tin Biscuits 147g", "Lale Nurello Assorted Chocolates", "Chili Garlic Green Peas 150g", "Spiced Preserved Plums 150g", "Natural Soft Dried Mango 150g", "Xinjiang Red Jujubes 100g", "Soft Dried Ginger 100g", "Lime-Leaf Crispy Chicken Floss"],
      heroBg: "#6B1D2F",
      accentColor: "#93C5FD",
      themeKey: "burgundy-floral",
      answerCapsuleVi: "Xuân Hòa Ca giá 830.000 VNĐ là phiên bản quà Tết VIP cao cấp nhất của Quà Tặng Thịnh Vượng với 8 tặng phẩm gồm bánh thiếc Goody, socola Nurello và 6 hũ đặc sản.",
      answerCapsuleEn: "Spring Harmony at 830,000 VND is the flagship VIP Tet gift box containing 8 luxury treats including Goody tin biscuits, Nurello chocolates, and 6 specialty jars.",
      sortOrder: 6,
    },
    {
      slug: "khuc-xuan-ca-combo-3",
      collectionKey: "khuc-xuan-ca",
      comboCode: "COMBO 3 - 104",
      nameVi: "Khúc Xuân Ca (mini) — Combo 3",
      nameEn: "Spring Melody (Mini) — Combo 3",
      shortNameVi: "Khúc Xuân Ca (C3)",
      shortNameEn: "Spring Melody (C3)",
      price: 640000,
      jarSpecVi: "3 Hũ Thiếc + Vang Đỏ",
      jarSpecEn: "3 Tin Jars + Red Wine",
      designDescVi: "Vỏ hộp Khúc Xuân Ca nâng cấp cấu hình bên trong với 3 hũ thiếc cao cấp và chai rượu vang đỏ Molino.",
      designDescEn: "Upgraded Spring Melody edition paired with 3 premium metallic tin jars and a bottle of Molino Red Wine.",
      itemsVi: ["Sợi Gà Sấy Lá Chanh Hũ Thiếc 100g", "Đậu Hà Lan Tỏi Ớt Hũ Thiếc 150g", "Mứt Gừng Sấy Dẻo Hũ Thiếc 100g", "Rượu Vang Đỏ Molino"],
      itemsEn: ["Lime-Leaf Crispy Chicken Floss Tin 100g", "Chili Garlic Green Peas Tin 150g", "Candied Ginger Slices Tin 100g", "Molino Red Wine"],
      heroBg: "#1F2A5C",
      accentColor: "#F472B6",
      themeKey: "festive-lion",
      answerCapsuleVi: "Khúc Xuân Ca Combo 3 giá 640.000 VNĐ kết hợp vỏ hộp xanh tím hiện đại cùng 3 hũ thiếc cao cấp và rượu vang đỏ Molino, thích hợp tri ân khách hàng thân thiết.",
      answerCapsuleEn: "Spring Melody Combo 3 at 640,000 VND upgrades the festive box with 3 premium tin jars and Molino red wine for valued clients.",
      sortOrder: 7,
    },
    {
      slug: "tet-dac-loc-ban-lon",
      collectionKey: "tet-dac-loc",
      comboCode: "COMBO 2 - 171",
      nameVi: "Tết Đắc Lộc (Bản Lớn)",
      nameEn: "Abundant Fortune Tet (Grand)",
      shortNameVi: "Tết Đắc Lộc (Lớn)",
      shortNameEn: "Abundant Fortune (Grand)",
      price: 750000,
      jarSpecVi: "3 Hũ + 3 Hộp + Rượu Mơ",
      jarSpecEn: "3 Jars + 3 Boxes + Apricot Wine",
      designDescVi: "Hộp đại sắc đỏ phú quý dập nổi linh vật vàng son, quy tụ trọn bộ 7 món trà, cà phê, mứt trái cây và rượu mơ.",
      designDescEn: "Grand crimson gift box with gold-embossed auspicious relief housing 7 curated tea, coffee, fruit, and wine selections.",
      itemsVi: ["Mứt Gừng Sấy Dẻo Hũ Nhựa 100g", "Hồng Táo Tân Cương Sấy Dẻo Hũ Nhựa 100g", "Đậu Hà Lan Tỏi Ớt Hũ Nhựa 150g", "Cà Phê Hoà Tan 3in1 Gourmet", "Oolong Tea", "Xoài Cao Nguyên Sấy Dẻo", "Rượu Mơ Bách Hương Phú Quý"],
      itemsEn: ["Soft Dried Ginger 100g", "Xinjiang Red Jujubes 100g", "Chili Garlic Green Peas 150g", "Gourmet 3-in-1 Coffee", "Oolong Tea", "Highland Soft Dried Mango", "Bach Huong Phu Quy Apricot Wine"],
      heroBg: "#8A1C22",
      accentColor: "#FBBF24",
      themeKey: "crimson-relief",
      answerCapsuleVi: "Tết Đắc Lộc (Bản Lớn) giá 750.000 VNĐ gồm 7 tặng phẩm đầy đặn trong hộp đại đỏ thẫm ép kim vàng, biểu trưng cho tài lộc và sự thịnh vượng đầu năm.",
      answerCapsuleEn: "Abundant Fortune Tet (Grand) at 750,000 VND combines 7 premium treats in a large gold-embossed crimson box symbolizing prosperity.",
      sortOrder: 8,
    },
  ];

  for (const p of productsSeed) {
    await prisma.product.upsert({
      where: { slug: p.slug },
      update: {},
      create: {
        categoryId: categoryMap[p.collectionKey],
        slug: p.slug,
        comboCode: p.comboCode,
        nameVi: p.nameVi,
        nameEn: p.nameEn,
        shortNameVi: p.shortNameVi,
        shortNameEn: p.shortNameEn,
        price: p.price,
        jarSpecVi: p.jarSpecVi,
        jarSpecEn: p.jarSpecEn,
        designDescVi: p.designDescVi,
        designDescEn: p.designDescEn,
        itemsVi: p.itemsVi,
        itemsEn: p.itemsEn,
        heroBg: p.heroBg,
        accentColor: p.accentColor,
        themeKey: p.themeKey,
        isFeaturedHero: true,
        status: PublishStatus.PUBLISHED,
        seoTitleVi: `${p.nameVi} (${p.comboCode}) — Quà Tặng Thịnh Vượng`,
        seoTitleEn: `${p.nameEn} (${p.comboCode}) — Thinh Vuong Corporate Gifts`,
        seoDescVi: p.designDescVi,
        seoDescEn: p.designDescEn,
        answerCapsuleVi: p.answerCapsuleVi,
        answerCapsuleEn: p.answerCapsuleEn,
        includeInLlms: true,
        sortOrder: p.sortOrder,
      },
    });
  }

  // 6. Posts (3 Featured News from index.html)
  const postsSeed = [
    {
      slug: "xu-huong-qua-tet-doanh-nghiep-2026",
      categorySlug: "xu-huong-qua-tet",
      titleVi: "Xu hướng quà Tết doanh nghiệp 2026: Tinh tế, bản sắc Việt và cá nhân hóa logo",
      titleEn: "2026 Corporate Tet Gift Trends: Vietnamese Heritage & Bespoke Branding",
      excerptVi: "Thay vì các giỏ quà đại trà, doanh nghiệp đang ưu tiên hộp quà mỹ thuật mang họa tiết Khổng Tước, Trúc Lâm kết hợp đặc sản vùng miền chuẩn nguồn gốc.",
      excerptEn: "Enterprises are shifting from generic hampers to fine-art gift boxes with Vietnamese heritage motifs, traceable delicacies, and foil-stamped logos.",
      contentVi: "Bước sang mùa Tết 2026, các doanh nghiệp không còn ưu tiên những giỏ quà gói màng co truyền thống mà chuyển dịch mạnh mẽ sang các bộ hộp quà mỹ thuật thiết kế đồng bộ, có khả năng tái sử dụng và lưu giữ dấu ấn thương hiệu.\n\nNhững họa tiết mang đậm tinh thần Á Đông như đôi chim Khổng Tước, Song Dương Trúc Lâm hay Lân Sư Rồng được xử lý hiện đại bằng kỹ thuật ép kim, thúc nổi 3D giúp món quà vừa trang trọng khi trưng bày, vừa gửi gắm lời chúc cát tường đầu năm.\n\nBên trong hộp, xu hướng kết hợp giữa đặc sản Việt tuyển chọn (mứt gừng sấy dẻo, xoài cao nguyên, hồng táo, trà Oolong) cùng vang đỏ hoặc rượu mơ truyền thống đáp ứng trọn vẹn nhu cầu thưởng thức của gia đình hiện đại.",
      contentEn: "Entering the 2026 Lunar New Year season, organizations are moving decisively away from generic shrink-wrapped hampers toward cohesive fine-art gift boxes designed for reusability and lasting brand recall.\n\nEastern heritage motifs such as twin peacocks, bamboo groves, and festive lion dances are modernized through gold foil stamping and 3D embossing.\n\nInside each box, curated Vietnamese specialties paired with fine red wine or traditional apricot wine deliver an authentic tasting experience.",
      answerCapsuleVi: "Xu hướng quà Tết doanh nghiệp 2026 tập trung vào bao bì giấy mỹ thuật mang họa tiết truyền thống Việt Nam, ép kim logo riêng và kết hợp đặc sản chuẩn nguồn gốc.",
      answerCapsuleEn: "2026 corporate Tet gifting prioritizes Vietnamese heritage fine-art packaging, custom foil logo stamping, and traceable gourmet delicacies.",
      coverTheme: "vermilion",
      readTimeMinutes: 4,
      publishedAt: new Date("2026-12-05T09:00:00Z"),
    },
    {
      slug: "bi-quyet-phan-bo-ngan-sach-qua-tet-b2b",
      categorySlug: "tu-van-b2b",
      titleVi: "Bí quyết phân bổ ngân sách quà Tết 470K – 830K cho từng nhóm đối tác & nhân sự",
      titleEn: "How to Allocate Corporate Tet Gift Budgets from 470K to 830K VND",
      excerptVi: "Hướng dẫn kết hợp linh hoạt giữa các dòng hộp mini (Tết Đắc Lộc, Khúc Xuân Ca) và dòng hộp đại cao cấp (Xuân Như Ý, Xuân Hòa Ca) cho doanh nghiệp.",
      excerptEn: "A practical guide to pairing compact staff gift boxes with flagship VIP editions for strategic partners and executives.",
      contentVi: "Để tối ưu hiệu quả tri ân mà vẫn kiểm soát tốt chi phí cuối năm, doanh nghiệp nên chia danh sách nhận quà thành 3 nhóm chính: Đối tác chiến lược/VIP, Khách hàng thân thiết và Đội ngũ nhân sự nội bộ.\n\nVới nhóm nhân sự và khách hàng phổ thông, các mẫu hộp mini như Tết Đắc Lộc (470.000 VNĐ), Khúc Xuân Ca Combo 1 (480.000 VNĐ) hoặc Lộc Dương Phúc Trường (490.000 VNĐ) mang lại sự chỉn chu với 3 hũ đặc sản và 1 chai rượu mơ.\n\nVới đối tác quan trọng hoặc ban lãnh đạo, doanh nghiệp có thể nâng cấp lên Khổng Tước Minh (580.000 VNĐ), Xuân Như Ý (740.000 VNĐ) hoặc phiên bản cao cấp nhất Xuân Hòa Ca (830.000 VNĐ) gồm 8 tặng phẩm phong phú.",
      contentEn: "To maximize appreciation while keeping year-end budgets predictable, segment recipients into three tiers: VIP partners, loyal clients, and internal staff.\n\nCompact sets (470,000 – 490,000 VND) provide refined presentation for staff, while large 7-to-8 item sets (740,000 – 830,000 VND) elevate executive and VIP partner gifting.",
      answerCapsuleVi: "Doanh nghiệp nên phân bổ ngân sách quà Tết thành 3 phân khúc: 470K–490K cho nhân sự, 580K–640K cho khách hàng thân thiết và 740K–830K cho đối tác VIP.",
      answerCapsuleEn: "Segment corporate Tet budgets into three tiers: 470K–490K VND for staff, 580K–640K VND for loyal clients, and 740K–830K VND for VIP partners.",
      coverTheme: "emerald",
      readTimeMinutes: 5,
      publishedAt: new Date("2026-11-28T09:00:00Z"),
    },
    {
      slug: "quy-trinh-ep-kim-logo-doanh-nghiep-48h",
      categorySlug: "giai-phap-in-an",
      titleVi: "Quy trình lên mockup & ép kim logo doanh nghiệp chuẩn sắc nét chỉ trong 48 giờ",
      titleEn: "48-Hour Corporate Logo Mockup & Gold Foil Stamping Workflow",
      excerptVi: "Khám phá kỹ thuật ép kim nhũ vàng, thúc nổi logo trên giấy mỹ thuật định lượng cao giúp ấn phẩm quà Tết ghi dấu ấn thương hiệu bền vững.",
      excerptEn: "Discover our precision gold-foil stamping and 3D embossing workflow that delivers physical corporate samples within 48 business hours.",
      contentVi: "Cá nhân hóa thương hiệu trên hộp quà Tết giúp doanh nghiệp gia tăng độ nhận diện một cách tinh tế mỗi khi đối tác mở quà. Tại Quà Tặng Thịnh Vượng, toàn bộ quy trình dựng mockup và duyệt mẫu được rút gọn trong 48 giờ làm việc.\n\nNgay sau khi tiếp nhận file logo vector và bộ nhận diện của quý công ty, đội ngũ thiết kế sẽ đề xuất vị trí ép kim nhũ vàng hoặc nhũ bạc phù hợp nhất trên nắp hộp, túi xách giấy mỹ thuật và thiệp chúc mừng năm mới.\n\nMẫu thực tế được kiểm tra nghiêm ngặt về độ bám nhũ, độ sắc nét đường nét nhỏ trước khi đưa vào sản xuất hàng loạt và bàn giao đa điểm trên toàn quốc.",
      contentEn: "Subtle brand personalization turns seasonal gifts into lasting touchpoints. Within 48 business hours of receiving your vector logo, our designers produce foil-stamped mockups and physical box samples across box lids, tote bags, and greeting cards before mass production.",
      answerCapsuleVi: "Quà Tặng Thịnh Vượng hoàn thiện mockup và mẫu hộp ép kim logo doanh nghiệp thực tế trong 48 giờ làm việc kể từ khi nhận file vector, đồng bộ nắp hộp, túi quà và thiệp.",
      answerCapsuleEn: "Thinh Vuong Corporate Gifts delivers vector mockups and physical gold-foil stamped gift box samples within 48 business hours.",
      coverTheme: "cobalt",
      readTimeMinutes: 3,
      publishedAt: new Date("2026-11-15T09:00:00Z"),
    },
  ];

  for (const post of postsSeed) {
    await prisma.post.upsert({
      where: { slug: post.slug },
      update: {},
      create: {
        categoryId: categoryMap[post.categorySlug],
        authorId: adminUser.id,
        slug: post.slug,
        titleVi: post.titleVi,
        titleEn: post.titleEn,
        excerptVi: post.excerptVi,
        excerptEn: post.excerptEn,
        contentVi: post.contentVi,
        contentEn: post.contentEn,
        coverTheme: post.coverTheme,
        readTimeMinutes: post.readTimeMinutes,
        status: PublishStatus.PUBLISHED,
        publishedAt: post.publishedAt,
        seoTitleVi: post.titleVi,
        seoTitleEn: post.titleEn,
        seoDescVi: post.excerptVi,
        seoDescEn: post.excerptEn,
        answerCapsuleVi: post.answerCapsuleVi,
        answerCapsuleEn: post.answerCapsuleEn,
        includeInLlms: true,
      },
    });
  }

  // 7. Services (4 Corporate B2B Services from index.html)
  const servicesSeed = [
    {
      slug: "thiet-ke-my-thuat-rieng",
      titleVi: "Thiết Kế Mỹ Thuật Riêng",
      titleEn: "Bespoke Fine-Art Packaging",
      summaryVi: "Vỏ hộp sử dụng giấy mỹ thuật định lượng cao, kỹ thuật ép kim, thúc nổi 3D sắc nét đi kèm túi xách đồng bộ từng chủ đề.",
      summaryEn: "Heavyweight fine-art paperboard with precision gold-foil stamping, 3D embossing, and matching themed tote bags.",
      contentVi: "Chúng tôi thiết kế độc quyền các bộ sưu tập hộp quà Tết mang đậm giá trị văn hóa Việt Nam, bảo đảm tính thẩm mỹ cao và nhận diện khác biệt cho doanh nghiệp.",
      contentEn: "Our in-house studio designs exclusive Tet gift packaging celebrating Vietnamese heritage with distinctive brand presence.",
      icon: "BookOpen",
      sortOrder: 1,
    },
    {
      slug: "tuyen-chon-tang-pham-chuan-nguon-goc",
      titleVi: "Tuyển Chọn Tặng Phẩm",
      titleEn: "Curated Traceable Delicacies",
      summaryVi: "Kết hợp hài hòa giữa hạt dinh dưỡng, mứt trái cây sấy dẻo, trà Oolong, cà phê Gourmet cùng vang nhập khẩu và rượu mơ truyền thống.",
      summaryEn: "Balanced curation of gourmet nuts, dried fruits, Oolong tea, specialty coffee, imported red wine, and traditional apricot wine.",
      contentVi: "100% tặng phẩm bên trong đều có chứng nhận an toàn thực phẩm, nguồn gốc xuất xứ rõ ràng và hạn sử dụng mới nhất cho mùa Tết.",
      contentEn: "100% of gift contents carry full food-safety certification, clear provenance, and peak seasonal freshness.",
      icon: "CheckCircle2",
      sortOrder: 2,
    },
    {
      slug: "ca-nhan-hoa-thuong-hieu-48h",
      titleVi: "Cá Nhân Hóa Thương Hiệu",
      titleEn: "48h Brand Personalization",
      summaryVi: "Hỗ trợ in ấn, ép kim logo doanh nghiệp lên nắp hộp, túi quà và thiết kế thiệp chúc mừng năm mới theo nhận diện riêng.",
      summaryEn: "Gold/silver foil logo stamping on box lids and tote bags plus custom New Year greeting cards matching your brand guidelines.",
      contentVi: "Hỗ trợ lên mockup và gửi hộp mẫu thực tế trong 48 giờ làm việc cho đơn hàng từ 20 hộp trở lên.",
      contentEn: "Vector mockups and physical samples delivered within 48 business hours for orders starting from 20 gift boxes.",
      icon: "Palette",
      sortOrder: 3,
    },
    {
      slug: "nang-luc-cung-ung-va-giao-hang-da-diem",
      titleVi: "Năng Lực Cung Ứng Lớn",
      titleEn: "Nationwide Multi-Point Fulfillment",
      summaryVi: "Quy trình kiểm soát chất lượng nghiêm ngặt, đóng gói chống sốc tiêu chuẩn và giao hàng đúng tiến độ trên toàn quốc.",
      summaryEn: "Strict QC inspection, 5-ply shockproof carton packaging, full VAT invoicing, and nationwide multi-branch delivery.",
      contentVi: "Đáp ứng đơn hàng từ 20 đến hơn 10.000 hộp quà với hợp đồng kinh tế, biên bản nghiệm thu và hóa đơn VAT điện tử đầy đủ.",
      contentEn: "Capable of fulfilling 20 to 10,000+ corporate sets with formal contracts, inspection reports, and compliant VAT invoices.",
      icon: "Package",
      sortOrder: 4,
    },
  ];

  for (const s of servicesSeed) {
    await prisma.service.upsert({
      where: { slug: s.slug },
      update: {},
      create: {
        categoryId: serviceCat.id,
        slug: s.slug,
        titleVi: s.titleVi,
        titleEn: s.titleEn,
        summaryVi: s.summaryVi,
        summaryEn: s.summaryEn,
        contentVi: s.contentVi,
        contentEn: s.contentEn,
        icon: s.icon,
        status: PublishStatus.PUBLISHED,
        seoTitleVi: `${s.titleVi} — Quà Tặng Thịnh Vượng`,
        seoTitleEn: `${s.titleEn} — Thinh Vuong Corporate Gifts`,
        seoDescVi: s.summaryVi,
        seoDescEn: s.summaryEn,
        answerCapsuleVi: s.summaryVi,
        answerCapsuleEn: s.summaryEn,
        includeInLlms: true,
        sortOrder: s.sortOrder,
      },
    });
  }

  // 8. Static CMS Pages
  const pagesSeed = [
    {
      slug: "ve-chung-toi",
      titleVi: "Về Quà Tặng Thịnh Vượng",
      titleEn: "About Thinh Vuong Corporate Gifts",
      contentVi: "Quà Tặng Thịnh Vượng là đơn vị chuyên thiết kế, chế tác bao bì hộp quà cao cấp và tuyển chọn đặc sản biếu tặng dịp lễ Tết. Mỗi bộ sưu tập đều được đầu tư bài bản từ họa tiết mỹ thuật truyền thống (Khổng Tước, Trúc Lâm, Lân Sư Rồng) đến quy chuẩn đóng gói khắt khe bên trong.\n\nChúng tôi đồng hành cùng hơn 350+ doanh nghiệp và tổ chức trong việc truyền tải lời tri ân trân trọng nhất tới đối tác, khách hàng và đội ngũ nhân sự.",
      contentEn: "Thinh Vuong Corporate Gifts specializes in fine-art luxury gift packaging and curated Vietnamese specialties for corporate Lunar New Year gifting. We partner with 350+ enterprises, banks, and organizations nationwide.",
      template: "ABOUT",
    },
    {
      slug: "chinh-sach-b2b",
      titleVi: "Chính Sách Đặt Hàng & Chiết Khấu Doanh Nghiệp",
      titleEn: "Corporate B2B Ordering & Discount Policy",
      contentVi: "Áp dụng chiết khấu bậc thang cho đơn hàng từ 20 hộp, 50 hộp, 200 hộp và trên 500 hộp. Hỗ trợ xuất hóa đơn VAT điện tử 100%, gửi hộp mẫu tận nơi và giao hàng đa điểm toàn quốc.",
      contentEn: "Tiered B2B volume discounts starting at 20, 50, 200, and 500+ boxes. Includes 100% electronic VAT invoicing, physical sample delivery, and multi-branch nationwide shipping.",
      template: "POLICY",
    },
  ];

  for (const pg of pagesSeed) {
    await prisma.page.upsert({
      where: { slug: pg.slug },
      update: {},
      create: {
        slug: pg.slug,
        titleVi: pg.titleVi,
        titleEn: pg.titleEn,
        contentVi: pg.contentVi,
        contentEn: pg.contentEn,
        template: pg.template,
        status: PublishStatus.PUBLISHED,
        seoTitleVi: pg.titleVi,
        seoTitleEn: pg.titleEn,
        answerCapsuleVi: pg.contentVi.slice(0, 220),
        answerCapsuleEn: pg.contentEn.slice(0, 220),
        includeInLlms: true,
      },
    });
  }

  // 9. FAQs (6 items)
  const faqCount = await prisma.faq.count();
  if (faqCount === 0) {
    await prisma.faq.createMany({
      data: [
        {
          questionVi: "1. Số lượng đặt hàng tối thiểu cho doanh nghiệp là bao nhiêu?",
          questionEn: "1. What is the minimum order quantity for corporate clients?",
          answerVi: "Từ 20 hộp quà trở lên, quý doanh nghiệp đã được áp dụng chính sách chiết khấu B2B theo bậc số lượng và hỗ trợ thiết kế thiệp chúc mừng năm mới miễn phí. Từ 50 hộp trở lên hỗ trợ ép kim logo trực tiếp lên nắp hộp và túi xách.",
          answerEn: "Orders from 20 boxes qualify for B2B tiered discounts and complimentary custom greeting cards. Orders from 50+ boxes include direct gold-foil logo stamping on box lids and tote bags.",
          sortOrder: 1,
        },
        {
          questionVi: "2. Thời gian lên mockup và ép kim logo mất bao lâu?",
          questionEn: "2. How long does logo mockup and foil stamping take?",
          answerVi: "Ngay sau khi tiếp nhận file logo vector (AI, PDF hoặc EPS), đội ngũ thiết kế sẽ dựng mockup và hoàn thiện hộp mẫu thực tế trong vòng 48 giờ làm việc để doanh nghiệp duyệt trước khi sản xuất hàng loạt.",
          answerEn: "Within 48 business hours of receiving your vector logo (AI, PDF, EPS), our team completes mockups and physical sample boxes for your approval.",
          sortOrder: 2,
        },
        {
          questionVi: "3. Doanh nghiệp có thể tùy chỉnh tặng phẩm bên trong hộp không?",
          questionEn: "3. Can we customize the gift items inside each box?",
          answerVi: "Có. Ngoài 8 cấu hình combo tiêu chuẩn, chuyên viên B2B sẽ tư vấn phối hợp lại thành phần bên trong (hũ thiếc/hũ nhựa đặc sản, trà Oolong, cà phê Gourmet, vang đỏ Molino hoặc rượu mơ) khớp nhất với ngân sách.",
          answerEn: "Yes. Beyond our 8 curated combos, our B2B specialists can tailor internal items to match your exact budget and recipient profile.",
          sortOrder: 3,
        },
        {
          questionVi: "4. Có hỗ trợ xuất hóa đơn VAT và hợp đồng kinh tế đầy đủ không?",
          questionEn: "4. Do you provide formal contracts and VAT invoices?",
          answerVi: "100% đơn hàng doanh nghiệp đều có hợp đồng kinh tế rõ ràng về tiến độ, quy cách đóng gói, biên bản nghiệm thu bàn giao và xuất hóa đơn VAT điện tử hợp lệ theo quy định.",
          answerEn: "100% of corporate orders include formal contracts, delivery acceptance notes, and compliant electronic VAT invoices.",
          sortOrder: 4,
        },
        {
          questionVi: "5. Chính sách giao hàng đa điểm & bảo vệ chống sốc như thế nào?",
          questionEn: "5. How do you handle multi-branch shipping and shockproof packaging?",
          answerVi: "Chúng tôi hỗ trợ giao hàng đa điểm tới nhiều chi nhánh trên toàn quốc. Mỗi hộp quà được đặt trong thùng carton 5 lớp kèm vách ngăn và mút chống sốc bảo vệ chai thủy tinh và giấy mỹ thuật.",
          answerEn: "We ship to multiple branches nationwide using 5-ply cartons with internal dividers and foam padding to protect glass bottles and fine-art lids.",
          sortOrder: 5,
        },
        {
          questionVi: "6. Nên đặt hàng trước Tết bao lâu để đảm bảo đủ mẫu mã đẹp nhất?",
          questionEn: "6. How early should we order before Lunar New Year?",
          answerVi: "Doanh nghiệp nên chốt phương án trước Tết từ 3 – 4 tuần để giữ sẵn số lượng vỏ hộp mỹ thuật độc quyền (đặc biệt Xuân Hòa Ca, Xuân Như Ý) và chủ động lịch giao nhận.",
          answerEn: "We recommend confirming orders 3–4 weeks before Tet to reserve flagship packaging inventory and secure priority delivery slots.",
          sortOrder: 6,
        },
      ],
    });
  }

  // 10. Partner Logos (8 items)
  const partnerCount = await prisma.partnerLogo.count();
  if (partnerCount === 0) {
    await prisma.partnerLogo.createMany({
      data: [
        { name: "AN PHÚ", subTitle: "Holdings", industryVi: "Tài chính & Đầu tư", industryEn: "Finance & Investment", svgKey: "triangle", sortOrder: 1 },
        { name: "PHƯƠNG ĐÔNG", subTitle: "Commercial Bank", industryVi: "Ngân hàng", industryEn: "Banking", svgKey: "circle", sortOrder: 2 },
        { name: "HÒA BÌNH", subTitle: "Construction", industryVi: "Xây dựng & Hạ tầng", industryEn: "Construction", svgKey: "building", sortOrder: 3 },
        { name: "SAO BẮC ĐẨU", subTitle: "Tech Solutions", industryVi: "Công nghệ thông tin", industryEn: "Information Tech", svgKey: "hex", sortOrder: 4 },
        { name: "ĐẠI AN", subTitle: "Insurance", industryVi: "Bảo hiểm nhân thọ", industryEn: "Life Insurance", svgKey: "shield", sortOrder: 5 },
        { name: "TÂN CẢNG", subTitle: "Logistics", industryVi: "Vận tải & Kho vận", industryEn: "Logistics", svgKey: "truck", sortOrder: 6 },
        { name: "NAM LONG", subTitle: "Real Estate", industryVi: "Bất động sản", industryEn: "Real Estate", svgKey: "estate", sortOrder: 7 },
        { name: "TÂM BÌNH", subTitle: "Pharma Group", industryVi: "Dược phẩm & Y tế", industryEn: "Pharmaceuticals", svgKey: "pharma", sortOrder: 8 },
      ],
    });
  }

  // 11. Testimonials (6 items)
  const testCount = await prisma.testimonial.count();
  if (testCount === 0) {
    await prisma.testimonial.createMany({
      data: [
        {
          customerName: "Chị Nguyễn Minh Hằng",
          roleVi: "Trưởng phòng Hành chính — Ngân hàng Phương Đông",
          roleEn: "Admin Manager — Phuong Dong Commercial Bank",
          companyName: "Ngân hàng Phương Đông",
          avatarInitials: "MH",
          avatarBg: "#8B1E24",
          rating: 5,
          orderTagVi: "250 hộp Xuân Hòa Ca",
          orderTagEn: "250 Spring Harmony Boxes",
          quoteVi: "Hộp quà Xuân Hòa Ca thiết kế rất sang trọng, ép kim logo ngân hàng lên nắp hộp sắc nét chỉ sau 2 ngày duyệt mẫu. Đối tác VIP phản hồi rất hài lòng về chất lượng bánh và trà bên trong.",
          quoteEn: "Spring Harmony looks truly luxurious—our bank logo was gold-foil stamped crisply within 2 days of sample approval. VIP partners loved the biscuits and tea.",
          sortOrder: 1,
        },
        {
          customerName: "Anh Trần Quốc Tuấn",
          roleVi: "Giám đốc Mua hàng — Tập đoàn An Phú",
          roleEn: "Procurement Director — An Phu Holdings",
          companyName: "Tập đoàn An Phú",
          avatarInitials: "QT",
          avatarBg: "#12413C",
          rating: 5,
          orderTagVi: "400 hộp Khổng Tước Minh",
          orderTagEn: "400 Peacock Splendor Boxes",
          quoteVi: "Điểm cộng lớn nhất là quy trình làm việc B2B cực kỳ chuyên nghiệp: gửi hộp mẫu tận văn phòng, đóng gói chống sốc cẩn thận và giao đúng hẹn tới 6 chi nhánh tỉnh cùng hóa đơn VAT đầy đủ.",
          quoteEn: "Highly professional B2B workflow: physical samples delivered to our office, shockproof cartons, on-time delivery across 6 regional branches, and complete VAT invoicing.",
          sortOrder: 2,
        },
        {
          customerName: "Chị Lê Phương Linh",
          roleVi: "Quản lý Nhân sự — Công nghệ Sao Bắc Đẩu",
          roleEn: "HR Manager — Sao Bac Dau Tech",
          companyName: "Công nghệ Sao Bắc Đẩu",
          avatarInitials: "PL",
          avatarBg: "#17376E",
          rating: 5,
          orderTagVi: "180 hộp Tết Đắc Lộc",
          orderTagEn: "180 Abundant Fortune Boxes",
          quoteVi: "Với mức ngân sách dưới 500.000đ cho khối nhân sự, mẫu Tết Đắc Lộc (mini) vẫn giữ được sự chỉn chu, túi xách đồng bộ đẹp mắt và đặc sản sấy dẻo rất hợp khẩu vị gia đình.",
          quoteEn: "Under 500,000 VND per staff member, Abundant Fortune (Mini) still feels elevated with matching tote bags and delicious dried fruit specialties.",
          sortOrder: 3,
        },
        {
          customerName: "Anh Phạm Đức Khải",
          roleVi: "Phó Giám đốc — Hòa Bình Construction",
          roleEn: "Deputy Director — Hoa Binh Construction",
          companyName: "Hòa Bình Construction",
          avatarInitials: "ĐK",
          avatarBg: "#6B1D2F",
          rating: 5,
          orderTagVi: "320 hộp Xuân Như Ý",
          orderTagEn: "320 Auspicious Spring Boxes",
          quoteVi: "Tông xanh coban của Xuân Như Ý lên màu cực kỳ nổi bật khi đặt thiệp chúc Tết đồng bộ nhận diện công ty. Tiến độ sản xuất và giao hàng trước Tết đúng cam kết 100%.",
          quoteEn: "The royal cobalt finish of Auspicious Spring paired beautifully with our branded greeting cards, delivered 100% on schedule.",
          sortOrder: 4,
        },
        {
          customerName: "Chị Vũ Ngọc Thảo",
          roleVi: "Trưởng bộ phận Đối ngoại — Bảo hiểm Đại An",
          roleEn: "External Relations Lead — Dai An Insurance",
          companyName: "Bảo hiểm Đại An",
          avatarInitials: "NT",
          avatarBg: "#27296D",
          rating: 5,
          orderTagVi: "150 hộp Lộc Dương",
          orderTagEn: "150 Prosperity Boxes",
          quoteVi: "Đội ngũ tư vấn rất nhiệt tình phối lại tặng phẩm theo ngân sách riêng của khối kinh doanh. Bao bì nắp cắt uốn lượn nhìn ngoài thực tế còn đẹp hơn hình catalog.",
          quoteEn: "The advisory team customized the gift contents to fit our sales division budget. The sculpted box lid looks even better in person.",
          sortOrder: 5,
        },
        {
          customerName: "Anh Hoàng Hải Bình",
          roleVi: "Giám đốc Điều hành — Bất động sản Nam Long",
          roleEn: "Managing Director — Nam Long Real Estate",
          companyName: "Bất động sản Nam Long",
          avatarInitials: "HB",
          avatarBg: "#7C1A20",
          rating: 5,
          orderTagVi: "220 hộp Khúc Xuân Ca",
          orderTagEn: "220 Spring Melody Boxes",
          quoteVi: "Đã đặt 3 mùa Tết liên tiếp tại Quà Tặng Thịnh Vượng. Hũ thiếc và rượu vang được chèn chống sốc kỹ, không một hộp nào bị móp méo khi vận chuyển đường dài.",
          quoteEn: "Our third consecutive Lunar New Year ordering here. Tin jars and wine bottles arrived intact with zero transit damage.",
          sortOrder: 6,
        },
      ],
    });
  }

  // 12. Default B2B Form Definition
  await prisma.form.upsert({
    where: { code: "b2b-consult" },
    update: {},
    create: {
      code: "b2b-consult",
      nameVi: "Tư Vấn Đặt Hàng Doanh Nghiệp B2B",
      nameEn: "Corporate B2B Consultation Form",
      descriptionVi: "Tiếp nhận yêu cầu báo giá, gửi mẫu thực tế và ép kim logo doanh nghiệp.",
      descriptionEn: "Receive B2B quotation requests, physical sample requests, and custom branding inquiries.",
      notifyEmail: "b2b@quatangthinhvuong.vn",
      isActive: true,
      fieldsSchema: [
        { name: "contactName", labelVi: "Họ và tên người liên hệ", labelEn: "Contact Name", required: true, type: "text" },
        { name: "contactPhone", labelVi: "Số điện thoại / Zalo", labelEn: "Phone / Zalo", required: true, type: "tel" },
        { name: "companyName", labelVi: "Tên Doanh nghiệp / Tổ chức", labelEn: "Company / Organization", required: false, type: "text" },
        { name: "quantityRange", labelVi: "Số lượng dự kiến", labelEn: "Estimated Quantity", required: false, type: "select" },
        { name: "collectionRef", labelVi: "Bộ sưu tập quan tâm", labelEn: "Interested Collection", required: false, type: "select" },
        { name: "note", labelVi: "Ghi chú thêm", labelEn: "Additional Notes", required: false, type: "textarea" },
      ],
    },
  });

  // 13. Dynamic Site Settings (NO HARDCODED CONFIG)
  const settingsSeed = [
    {
      group: "identity",
      key: "site_identity",
      valueJson: {
        monogram: "TV",
        siteNameVi: "QUÀ TẶNG THỊNH VƯỢNG",
        siteNameEn: "THINH VUONG GIFTS",
        taglineVi: "SET Quà tặng cho Doanh nghiệp",
        taglineEn: "Luxury Corporate Gift Sets",
        logoUrl: "",
        faviconUrl: "",
        defaultTheme: "style-1",
      },
    },
    {
      group: "contact",
      key: "contact_info",
      valueJson: {
        hotline: "0900 888 686",
        email: "b2b@quatangthinhvuong.vn",
        addressVi: "TP. Hồ Chí Minh & Hà Nội — Giao hàng toàn quốc",
        addressEn: "Ho Chi Minh City & Hanoi — Nationwide Delivery",
        workingHoursVi: "Thứ 2 – Thứ 7 (08:00 – 18:00)",
        workingHoursEn: "Mon – Sat (08:00 – 18:00)",
        sameAs: [
          "https://quatangthinhvuong.vn",
        ],
      },
    },
    {
      group: "header",
      key: "header_config",
      valueJson: {
        ctaLabelVi: "Tư vấn ngay",
        ctaLabelEn: "Get Quote",
        ctaHref: "#tu-van-doanh-nghiep",
        navLinks: [
          { labelVi: "Bộ sưu tập", labelEn: "Collections", href: "#bo-suu-tap" },
          { labelVi: "Phân loại", labelEn: "Filter", href: "#phan-loai" },
          { labelVi: "Về chúng tôi", labelEn: "About Us", href: "#ve-chung-toi" },
          { labelVi: "Khách hàng", labelEn: "Clients", href: "#khach-hang" },
          { labelVi: "Tin tức", labelEn: "News", href: "#tin-tuc" },
          { labelVi: "FAQ", labelEn: "FAQ", href: "#faq" },
          { labelVi: "Tư vấn B2B", labelEn: "B2B Quote", href: "#tu-van-doanh-nghiep" },
        ],
      },
    },
    {
      group: "footer",
      key: "footer_config",
      valueJson: {
        descriptionVi: "Ấn phẩm Catalog trưng bày bộ sưu tập Quà Tặng Tết Doanh Nghiệp. Mức giá niêm yết mang tính chất tham khảo cho từng cấu hình hộp và túi quà đi kèm.",
        descriptionEn: "Corporate Lunar New Year Gift Catalog. Listed prices are reference rates for each curated gift box and matching fine-art tote bag.",
        specNoteVi: "Tất cả mẫu hộp đều đi kèm túi xách giấy mỹ thuật đồng bộ họa tiết. Hỗ trợ tư vấn phối hợp tặng phẩm theo ngân sách riêng của từng doanh nghiệp.",
        specNoteEn: "Every gift box includes a matching fine-art tote bag. Custom gift combinations available for corporate budgets.",
        copyrightVi: "Copyright © 2026 Toàn bộ bản quyền thuộc sở hữu bởi Quà Tặng Thịnh Vượng.",
        copyrightEn: "Copyright © 2026 All rights reserved by Thinh Vuong Corporate Gifts.",
        creditText: "Thiết kế bởi Mirava.",
        showThemeSwitcher: true,
      },
    },
    {
      group: "seo_geo",
      key: "seo_geo_config",
      valueJson: {
        defaultTitleVi: "Quà tặng Thịnh Vượng - Gói quà tặng Doanh nghiệp cao cấp",
        defaultTitleEn: "Thinh Vuong Gifts - Luxury Corporate Gift Sets Vietnam",
        defaultDescVi: "Chuyên thiết kế, chế tác hộp quà Tết doanh nghiệp cao cấp, ép kim logo 48 giờ, xuất hóa đơn VAT và giao hàng đa điểm toàn quốc.",
        defaultDescEn: "Bespoke Vietnamese corporate Tet gift boxes with 48-hour logo foil stamping, curated delicacies, VAT invoicing, and nationwide delivery.",
        llmsSummary: "Quà Tặng Thịnh Vượng is a Vietnamese B2B corporate gift house specializing in luxury Lunar New Year (Tet) gift boxes (470,000 – 830,000 VND), custom 48-hour gold-foil logo stamping, VAT invoicing, and nationwide multi-branch fulfillment.",
        allowAiCrawlers: {
          GPTBot: true,
          PerplexityBot: true,
          ClaudeBot: true,
          OAISearchBot: true,
        },
      },
    },
  ];

  for (const s of settingsSeed) {
    await prisma.siteSetting.upsert({
      where: { key: s.key },
      update: {},
      create: s,
    });
  }

  // 14. Empty UNCONFIGURED Google Integration Configs (STRICTLY ZERO MOCK ANALYTICS DATA)
  const providers: { provider: IntegrationProvider; publicConfigJson: object }[] = [
    {
      provider: IntegrationProvider.GA4,
      publicConfigJson: { measurementId: "", propertyId: "" },
    },
    {
      provider: IntegrationProvider.GSC,
      publicConfigJson: { siteUrl: "", verificationToken: "" },
    },
    {
      provider: IntegrationProvider.GTM,
      publicConfigJson: { containerId: "" },
    },
    {
      provider: IntegrationProvider.GOOGLE_ADS,
      publicConfigJson: { conversionId: "", conversionLabel: "" },
    },
  ];

  for (const p of providers) {
    await prisma.integrationConfig.upsert({
      where: { provider: p.provider },
      update: {},
      create: {
        provider: p.provider,
        isEnabled: false,
        publicConfigJson: p.publicConfigJson,
        lastCheckStatus: ConnectionStatus.UNCONFIGURED,
      },
    });
  }

  console.log("Seed completed successfully!");
  console.log(`Super Admin: ${adminEmail}`);
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
