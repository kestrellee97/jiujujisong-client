/**
 * 数据初始化脚本
 * 生成30个北京前置仓的mock数据和50+酒类商品数据
 * 
 * 使用方法：
 * node scripts/init-data.js
 * 
 * 生成的JSON文件在 scripts/mock-data/ 目录下
 * 可以通过微信开发者工具的云开发控制台导入
 */

const fs = require('fs');
const path = require('path');

const OUTPUT_DIR = path.join(__dirname, 'mock-data');
if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

// ========== 前置仓数据 ==========
function generateWarehouses() {
  const warehouses = [
    // 朝阳区 (8个)
    { name: '酒局急送·朝阳大悦城仓', address: '北京市朝阳区朝阳北路101号', lat: 39.9219, lng: 116.4942, district: '朝阳区' },
    { name: '酒局急送·三里屯仓', address: '北京市朝阳区三里屯路19号', lat: 39.9332, lng: 116.4543, district: '朝阳区' },
    { name: '酒局急送·望京SOHO仓', address: '北京市朝阳区望京街10号', lat: 39.9977, lng: 116.4734, district: '朝阳区' },
    { name: '酒局急送·国贸仓', address: '北京市朝阳区建国门外大街1号', lat: 39.9086, lng: 116.4596, district: '朝阳区' },
    { name: '酒局急送·常营仓', address: '北京市朝阳区常营民族家园', lat: 39.9282, lng: 116.5633, district: '朝阳区' },
    { name: '酒局急送·双井仓', address: '北京市朝阳区东三环中路20号', lat: 39.8989, lng: 116.4628, district: '朝阳区' },
    { name: '酒局急送·亚运村仓', address: '北京市朝阳区慧忠路3号', lat: 40.0048, lng: 116.4087, district: '朝阳区' },
    { name: '酒局急送·青年路仓', address: '北京市朝阳区青年路29号', lat: 39.9282, lng: 116.5099, district: '朝阳区' },
    
    // 海淀区 (6个)
    { name: '酒局急送·中关村仓', address: '北京市海淀区中关村大街27号', lat: 39.9838, lng: 116.3163, district: '海淀区' },
    { name: '酒局急送·五道口仓', address: '北京市海淀区成府路28号', lat: 39.9928, lng: 116.3389, district: '海淀区' },
    { name: '酒局急送·西二旗仓', address: '北京市海淀区西二旗大街', lat: 40.0553, lng: 116.3099, district: '海淀区' },
    { name: '酒局急送·学院路仓', address: '北京市海淀区学院路30号', lat: 39.9876, lng: 116.3499, district: '海淀区' },
    { name: '酒局急送·万柳仓', address: '北京市海淀区万柳中路', lat: 39.9668, lng: 116.2933, district: '海淀区' },
    { name: '酒局急送·上地仓', address: '北京市海淀区上地信息路', lat: 40.0363, lng: 116.3134, district: '海淀区' },
    
    // 东城区 (3个)
    { name: '酒局急送·王府井仓', address: '北京市东城区王府井大街138号', lat: 39.9139, lng: 116.4103, district: '东城区' },
    { name: '酒局急送·东直门仓', address: '北京市东城区东直门外大街', lat: 39.9453, lng: 116.4354, district: '东城区' },
    { name: '酒局急送·崇文门仓', address: '北京市东城区崇文门外大街', lat: 39.8982, lng: 116.4162, district: '东城区' },
    
    // 西城区 (3个)
    { name: '酒局急送·西单仓', address: '北京市西城区西单北大街120号', lat: 39.9119, lng: 116.3779, district: '西城区' },
    { name: '酒局急送·金融街仓', address: '北京市西城区金融大街甲15号', lat: 39.9151, lng: 116.3603, district: '西城区' },
    { name: '酒局急送·德胜门仓', address: '北京市西城区德外大街', lat: 39.9573, lng: 116.3770, district: '西城区' },
    
    // 丰台区 (3个)
    { name: '酒局急送·丰台科技园仓', address: '北京市丰台区丰台科技园', lat: 39.8431, lng: 116.2862, district: '丰台区' },
    { name: '酒局急送·方庄仓', address: '北京市丰台区方庄路18号', lat: 39.8637, lng: 116.4256, district: '丰台区' },
    { name: '酒局急送·草桥仓', address: '北京市丰台区草桥东路', lat: 39.8491, lng: 116.3623, district: '丰台区' },
    
    // 大兴区 (3个)
    { name: '酒局急送·大兴天宫院仓', address: '北京市大兴区天宫院', lat: 39.7269, lng: 116.3381, district: '大兴区' },
    { name: '酒局急送·亦庄仓', address: '北京市大兴区亦庄经济开发区', lat: 39.7879, lng: 116.5048, district: '大兴区' },
    { name: '酒局急送·黄村仓', address: '北京市大兴区黄村镇', lat: 39.7368, lng: 116.3302, district: '大兴区' },
    
    // 通州区 (2个)
    { name: '酒局急送·通州万达仓', address: '北京市通州区新华西街58号', lat: 39.9021, lng: 116.6553, district: '通州区' },
    { name: '酒局急送·北苑仓', address: '北京市通州区北苑', lat: 39.9156, lng: 116.6297, district: '通州区' },
    
    // 昌平区 (2个)
    { name: '酒局急送·回龙观仓', address: '北京市昌平区回龙观西大街', lat: 40.0707, lng: 116.3287, district: '昌平区' },
    { name: '酒局急送·天通苑仓', address: '北京市昌平区天通苑', lat: 40.0814, lng: 116.4164, district: '昌平区' }
  ];

  return warehouses.map((wh, index) => ({
    _id: `warehouse_${String(index + 1).padStart(3, '0')}`,
    name: wh.name,
    address: wh.address,
    district: wh.district,
    latitude: wh.lat,
    longitude: wh.lng,
    serviceRadius: 3, // km
    openTime: '09:00',
    closeTime: '23:00',
    phone: `010-${String(80000000 + index * 111).substring(0, 8)}`,
    status: 'active',
    createTime: new Date().toISOString()
  }));
}

// ========== 商品数据 ==========
function generateProducts() {
  const products = [
    // 啤酒 (15个)
    { name: '青岛啤酒经典', category: 'beer', price: 2990, spec: '500ml×6罐', brand: '青岛', description: '青岛啤酒经典1903，传承百年德国酿造工艺，麦香浓郁，口感清爽。', alcohol: '4.7%', tags: ['热销'] },
    { name: '百威啤酒', category: 'beer', price: 3590, spec: '500ml×6罐', brand: '百威', description: '全球销量领先的啤酒品牌，采用纯天然原料酿造，口感醇厚。', alcohol: '3.6%', tags: ['热销'] },
    { name: '科罗娜啤酒', category: 'beer', price: 5990, spec: '330ml×6瓶', brand: '科罗娜', description: '墨西哥进口，搭配青柠更佳，清新爽口的经典淡啤酒。', alcohol: '4.5%', tags: ['进口'] },
    { name: '1664白啤酒', category: 'beer', price: 6590, spec: '330ml×6瓶', brand: '1664', description: '法国进口，源自1664年的经典白啤，柑橘清香，细腻泡沫。', alcohol: '5.0%', tags: ['进口', '推荐'] },
    { name: '福佳白啤酒', category: 'beer', price: 5590, spec: '330ml×6瓶', brand: '福佳', description: '比利时经典小麦白啤，添加芫荽和橙皮，风味独特。', alcohol: '4.9%', tags: ['进口'] },
    { name: '喜力啤酒', category: 'beer', price: 4590, spec: '330ml×6瓶', brand: '喜力', description: '荷兰进口，全球知名啤酒品牌，均衡的苦味和清新口感。', alcohol: '5.0%', tags: ['进口'] },
    { name: '雪花勇闯天涯', category: 'beer', price: 1990, spec: '500ml×6罐', brand: '雪花', description: '华润雪花旗下经典产品，清爽甘甜，适合各种聚会场景。', alcohol: '4.0%' },
    { name: '哈尔滨啤酒冰纯', category: 'beer', price: 1590, spec: '500ml×6罐', brand: '哈尔滨', description: '冰纯系列，口感清冽，北方经典啤酒品牌。', alcohol: '3.6%' },
    { name: '三得利啤酒', category: 'beer', price: 3990, spec: '350ml×6罐', brand: '三得利', description: '日本进口，精选优质大麦和啤酒花，口感柔和细腻。', alcohol: '4.5%', tags: ['进口'] },
    { name: '精酿IPA啤酒', category: 'beer', price: 4990, spec: '330ml×4瓶', brand: '鬼才', description: '国产精酿IPA，美式酒花，热带水果香气，苦味明显。', alcohol: '6.5%', tags: ['精酿'] },
    { name: '燕京啤酒U8', category: 'beer', price: 2390, spec: '500ml×6罐', brand: '燕京', description: '燕京U8小度酒，8度原麦汁，更适合中国人的口味。', alcohol: '2.5%' },
    { name: '乌苏啤酒', category: 'beer', price: 3990, spec: '620ml×6瓶', brand: '乌苏', description: '新疆乌苏啤酒，夺命大乌苏，口感醇厚，劲头十足。', alcohol: '4.0%', tags: ['热销'] },
    { name: '百帝王小麦啤酒', category: 'beer', price: 7990, spec: '500ml×6瓶', brand: '百帝王', description: '德国进口小麦啤酒，传统巴伐利亚工艺，丁香和香蕉风味。', alcohol: '5.3%', tags: ['进口'] },
    { name: '罗斯福10号', category: 'beer', price: 3900, spec: '330ml×1瓶', brand: '罗斯福', description: '比利时修道院啤酒，深色浓郁，焦糖和黑巧克力风味。', alcohol: '11.3%', tags: ['精酿', '高端'] },
    { name: '白熊啤酒', category: 'beer', price: 4590, spec: '330ml×6瓶', brand: '白熊', description: '比利时进口白啤，柑橘芬芳，口感清爽。', alcohol: '4.7%', tags: ['进口'] },
    
    // 白酒 (12个)
    { name: '飞天茅台53度', category: 'baijiu', price: 299900, spec: '500ml', brand: '茅台', description: '贵州茅台酒股份有限公司出品，酱香型白酒典范，酱香突出，幽雅细腻。', alcohol: '53%', tags: ['高端', '酱香'] },
    { name: '五粮液52度', category: 'baijiu', price: 119900, spec: '500ml', brand: '五粮液', description: '五粮液核心产品，浓香型白酒标杆，绵甜净爽，余味悠长。', alcohol: '52%', tags: ['高端', '浓香'] },
    { name: '泸州老窖特曲', category: 'baijiu', price: 19900, spec: '500ml', brand: '泸州老窖', description: '浓香型白酒代表作，窖香浓郁，口味醇和。', alcohol: '52%', tags: ['浓香'] },
    { name: '红星二锅头', category: 'baijiu', price: 1590, spec: '500ml', brand: '红星', description: '北京经典口粮酒，清香纯正，绵甜爽净。', alcohol: '56%' },
    { name: '牛栏山二锅头', category: 'baijiu', price: 1290, spec: '500ml', brand: '牛栏山', description: '百年牛酒，地道北京味道，性价比之王。', alcohol: '42%' },
    { name: '汾酒青花20', category: 'baijiu', price: 39900, spec: '500ml', brand: '汾酒', description: '汾酒青花瓷系列，清香型白酒典范，入口绵柔。', alcohol: '53%', tags: ['清香'] },
    { name: '洋河梦之蓝M3', category: 'baijiu', price: 39900, spec: '500ml', brand: '洋河', description: '绵柔型白酒代表，如梦如幻的口感体验。', alcohol: '52%', tags: ['绵柔'] },
    { name: '郎酒红花郎10年', category: 'baijiu', price: 49900, spec: '500ml', brand: '郎酒', description: '酱香型白酒佳品，十年窖藏，口感醇厚。', alcohol: '53%', tags: ['酱香'] },
    { name: '剑南春水晶剑', category: 'baijiu', price: 49900, spec: '500ml', brand: '剑南春', description: '浓香型白酒名酒，芳香浓郁，绵柔甘洌。', alcohol: '52%', tags: ['浓香'] },
    { name: '竹叶青露酒', category: 'baijiu', price: 9900, spec: '500ml', brand: '竹叶青', description: '历史名酒，以汾酒为基酒，添加多种草本植物。', alcohol: '45%', tags: ['养生'] },
    { name: '江小白', category: 'baijiu', price: 2990, spec: '100ml×4瓶', brand: '江小白', description: '年轻人的白酒，清淡纯净，适合聚会社交。', alcohol: '40%' },
    { name: '国窖1573', category: 'baijiu', price: 109900, spec: '500ml', brand: '泸州老窖', description: '泸州老窖高端系列，国宝窖池酿造，醇厚甘美。', alcohol: '52%', tags: ['高端', '浓香'] },

    // 红酒 (10个)
    { name: '拉菲传奇波尔多', category: 'wine', price: 19900, spec: '750ml', brand: '拉菲', description: '拉菲罗斯柴尔德家族出品，波尔多AOC级别，果香丰富，单宁柔和。', alcohol: '13.5%', tags: ['法国', '推荐'] },
    { name: '奔富Bin389', category: 'wine', price: 39900, spec: '750ml', brand: '奔富', description: '澳大利亚顶级酒庄，赤霞珠西拉混酿，口感浓郁。', alcohol: '14.5%', tags: ['澳洲', '高端'] },
    { name: '长城干红葡萄酒', category: 'wine', price: 6990, spec: '750ml', brand: '长城', description: '中国知名红酒品牌，精选优质赤霞珠酿造。', alcohol: '12.5%' },
    { name: '张裕解百纳', category: 'wine', price: 8990, spec: '750ml', brand: '张裕', description: '中国百年酒庄，经典解百纳系列，口感平衡。', alcohol: '12%' },
    { name: '黄尾袋鼠西拉红葡萄酒', category: 'wine', price: 5990, spec: '750ml', brand: '黄尾袋鼠', description: '澳大利亚最受欢迎的葡萄酒品牌，果味浓郁，易饮。', alcohol: '13.5%', tags: ['澳洲'] },
    { name: '莫埃尔香槟', category: 'wine', price: 39900, spec: '750ml', brand: '酩悦', description: '法国香槟区著名酒庄，细腻气泡，优雅果香。', alcohol: '12%', tags: ['法国', '香槟', '高端'] },
    { name: '圣芝红葡萄酒', category: 'wine', price: 12900, spec: '750ml', brand: '圣芝', description: '西班牙里奥哈产区，陈酿12个月，橡木桶风味。', alcohol: '13.5%', tags: ['西班牙'] },
    { name: '意大利基安蒂红酒', category: 'wine', price: 15900, spec: '750ml', brand: '安东尼', description: '托斯卡纳经典产区，桑娇维塞葡萄酿造，酸度适中。', alcohol: '13%', tags: ['意大利'] },
    { name: '甜白葡萄酒莫斯卡托', category: 'wine', price: 8990, spec: '750ml', brand: '卡斯特', description: '意大利甜白起泡酒，蜜桃和白花香气，微甜清爽。', alcohol: '5.5%', tags: ['甜酒'] },
    { name: '智利红魔鬼赤霞珠', category: 'wine', price: 7990, spec: '750ml', brand: '红魔鬼', description: '智利中央山谷产区，赤霞珠单一品种，浆果风味。', alcohol: '13.5%', tags: ['智利'] },

    // 洋酒 (10个)
    { name: '杰克丹尼威士忌', category: 'spirits', price: 16900, spec: '700ml', brand: '杰克丹尼', description: '美国田纳西威士忌第一品牌，香草和焦糖风味。', alcohol: '40%', tags: ['威士忌', '热销'] },
    { name: '百利甜酒', category: 'spirits', price: 13900, spec: '700ml', brand: '百利', description: '爱尔兰奶油利口酒，丝滑奶油与威士忌的完美融合。', alcohol: '17%', tags: ['利口酒', '推荐'] },
    { name: '轩尼诗VSOP', category: 'spirits', price: 49900, spec: '700ml', brand: '轩尼诗', description: '法国干邑白兰地，优雅醇厚，层次丰富。', alcohol: '40%', tags: ['干邑', '高端'] },
    { name: '绝对伏特加原味', category: 'spirits', price: 10900, spec: '700ml', brand: '绝对', description: '瑞典进口伏特加，纯净顺滑，调酒首选。', alcohol: '40%', tags: ['伏特加'] },
    { name: '马爹利VS', category: 'spirits', price: 29900, spec: '700ml', brand: '马爹利', description: '法国干邑白兰地，果香馥郁，余味绵长。', alcohol: '40%', tags: ['干邑'] },
    { name: '野格利口酒', category: 'spirits', price: 13900, spec: '700ml', brand: '野格', description: '德国草本利口酒，56种草药配方，冰镇更佳。', alcohol: '35%', tags: ['利口酒', '热销'] },
    { name: '三得利角瓶威士忌', category: 'spirits', price: 8990, spec: '700ml', brand: '三得利', description: '日本调和威士忌，口感柔和，适合Highball。', alcohol: '40%', tags: ['威士忌'] },
    { name: '百加得白朗姆酒', category: 'spirits', price: 8990, spec: '750ml', brand: '百加得', description: '全球销量第一的朗姆酒，清新果香，莫吉托必备。', alcohol: '40%', tags: ['朗姆酒'] },
    { name: '皇家礼炮21年', category: 'spirits', price: 89900, spec: '700ml', brand: '皇家礼炮', description: '苏格兰调和威士忌巅峰之作，至少21年陈酿。', alcohol: '40%', tags: ['威士忌', '高端'] },
    { name: '哥顿金酒', category: 'spirits', price: 7990, spec: '700ml', brand: '哥顿', description: '英国经典金酒品牌，杜松子清香，适合调制金汤力。', alcohol: '43%', tags: ['金酒'] },
    
    // 零食 (4个)
    { name: '混合坚果仁', category: 'snacks', price: 2990, spec: '250g', brand: '三只松鼠', description: '精选腰果、巴旦木、核桃仁、蔓越莓干混合装。', tags: ['热销'] },
    { name: '牛肉干', category: 'snacks', price: 3990, spec: '200g', brand: '科尔沁', description: '内蒙古风干牛肉干，原味手撕，高蛋白零食。' },
    { name: '鱿鱼丝', category: 'snacks', price: 1990, spec: '150g', brand: '百草味', description: '碳烤鱿鱼丝，香辣口味，嚼劲十足的下酒零食。' },
    { name: '薯片大礼包', category: 'snacks', price: 2490, spec: '混合6包', brand: '乐事', description: '多口味薯片组合装，聚会必备。' },
    
    // 下酒菜 (4个)
    { name: '卤味拼盘', category: 'food', price: 3990, spec: '350g', brand: '周黑鸭', description: '精选卤鸭脖、鸭翅、鸭锁骨拼盘，麻辣鲜香。', tags: ['热销'] },
    { name: '花毛一体花生', category: 'food', price: 1290, spec: '200g', brand: '黄飞红', description: '麻辣花生配毛豆，经典下酒搭档。' },
    { name: '泡椒凤爪', category: 'food', price: 1890, spec: '300g', brand: '有友', description: '重庆风味泡椒凤爪，酸辣开胃。', tags: ['推荐'] },
    { name: '毛豆', category: 'food', price: 990, spec: '250g', brand: '新鲜', description: '盐水毛豆，新鲜现煮，经典下酒小菜。' }
  ];

  return products.map((product, index) => ({
    _id: `product_${String(index + 1).padStart(3, '0')}`,
    name: product.name,
    category: product.category,
    price: product.price,
    originalPrice: product.tags && product.tags.includes('热销') ? Math.round(product.price * 1.2) : null,
    spec: product.spec,
    brand: product.brand || '',
    description: product.description,
    alcohol: product.alcohol || '',
    origin: getOrigin(product),
    images: [
      `https://placeholder.pics/svg/400x400/1E2A4A/D4A574/${encodeURIComponent(product.name)}`,
      `https://placeholder.pics/svg/400x400/16213E/E8D5B7/${encodeURIComponent(product.brand || product.name)}`
    ],
    tags: product.tags || [],
    salesCount: Math.floor(Math.random() * 5000) + 100,
    sortOrder: index,
    status: 'active',
    createTime: new Date().toISOString()
  }));
}

function getOrigin(product) {
  const origins = {
    '科罗娜': '墨西哥', '1664': '法国', '福佳': '比利时', '喜力': '荷兰',
    '三得利': '日本', '百帝王': '德国', '罗斯福': '比利时', '白熊': '比利时',
    '拉菲': '法国', '奔富': '澳大利亚', '黄尾袋鼠': '澳大利亚', '酩悦': '法国',
    '红魔鬼': '智利', '杰克丹尼': '美国', '百利': '爱尔兰', '轩尼诗': '法国',
    '绝对': '瑞典', '马爹利': '法国', '野格': '德国', '百加得': '波多黎各',
    '皇家礼炮': '苏格兰', '哥顿': '英国'
  };
  return origins[product.brand] || '中国';
}

// ========== 分类数据 ==========
function generateCategories() {
  return [
    { id: 'beer', name: '啤酒', icon: '🍺', sortOrder: 1, description: '国产啤酒、进口啤酒、精酿啤酒' },
    { id: 'baijiu', name: '白酒', icon: '🍶', sortOrder: 2, description: '酱香、浓香、清香、兼香' },
    { id: 'wine', name: '红酒', icon: '🍷', sortOrder: 3, description: '法国、澳洲、智利、意大利' },
    { id: 'spirits', name: '洋酒', icon: '🥃', sortOrder: 4, description: '威士忌、白兰地、伏特加、利口酒' },
    { id: 'snacks', name: '零食', icon: '🍿', sortOrder: 5, description: '坚果、肉脯、薯片' },
    { id: 'food', name: '下酒菜', icon: '🥜', sortOrder: 6, description: '卤味、花生、毛豆、凤爪' }
  ];
}

// ========== 库存数据 ==========
function generateInventory(warehouses, products) {
  const inventory = [];
  let id = 1;
  
  warehouses.forEach(wh => {
    products.forEach(product => {
      inventory.push({
        _id: `inv_${String(id++).padStart(5, '0')}`,
        warehouseId: wh._id,
        productId: product._id,
        stock: Math.floor(Math.random() * 50) + 5, // 5-54 件库存
        updateTime: new Date().toISOString()
      });
    });
  });

  return inventory;
}

// ========== 生成并写入文件 ==========
function main() {
  console.log('开始生成 mock 数据...\n');

  const warehouses = generateWarehouses();
  const products = generateProducts();
  const categories = generateCategories();
  const inventory = generateInventory(warehouses, products);

  // 写入仓库数据
  fs.writeFileSync(
    path.join(OUTPUT_DIR, 'mock-warehouses.json'),
    JSON.stringify(warehouses, null, 2),
    'utf8'
  );
  console.log(`✓ 仓库数据：${warehouses.length} 条 -> mock-data/mock-warehouses.json`);

  // 写入商品数据
  fs.writeFileSync(
    path.join(OUTPUT_DIR, 'mock-products.json'),
    JSON.stringify(products, null, 2),
    'utf8'
  );
  console.log(`✓ 商品数据：${products.length} 条 -> mock-data/mock-products.json`);

  // 写入分类数据
  fs.writeFileSync(
    path.join(OUTPUT_DIR, 'mock-categories.json'),
    JSON.stringify(categories, null, 2),
    'utf8'
  );
  console.log(`✓ 分类数据：${categories.length} 条 -> mock-data/mock-categories.json`);

  // 写入库存数据（较大文件，分仓库写入）
  fs.writeFileSync(
    path.join(OUTPUT_DIR, 'mock-inventory.json'),
    JSON.stringify(inventory, null, 2),
    'utf8'
  );
  console.log(`✓ 库存数据：${inventory.length} 条 -> mock-data/mock-inventory.json`);

  console.log('\n数据生成完毕！');
  console.log('请通过微信开发者工具 -> 云开发控制台 -> 数据库 导入对应JSON文件：');
  console.log('  warehouses <- mock-warehouses.json');
  console.log('  products   <- mock-products.json');
  console.log('  categories <- mock-categories.json');
  console.log('  inventory  <- mock-inventory.json');
}

main();
