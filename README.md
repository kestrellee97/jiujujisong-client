# 酒局急送 - 酒类即时零售小程序

## 项目概述
微信小程序原生开发 + 云开发，覆盖北京30个前置仓的酒类即时零售平台。

## 快速开始

1. 使用微信开发者工具打开本项目
2. 修改 `project.config.json` 中的 `appid` 为你的小程序 AppID
3. 修改 `app.js` 中的 `cloudEnvId` 为你的云开发环境ID
4. 修改 `utils/location.js` 和 `app.js` 中的腾讯地图 Key
5. 在云开发控制台创建以下数据库集合：
   - `warehouses` - 仓库
   - `products` - 商品
   - `categories` - 分类
   - `inventory` - 库存
   - `orders` - 订单
   - `users` - 用户
   - `addresses` - 地址
   - `user_coupons` - 用户优惠券
   - `coupon_templates` - 优惠券模板
6. 运行 `node scripts/init-data.js` 生成mock数据，然后通过云开发控制台导入
7. 上传所有云函数

## 项目结构
```
jiuxiaoer-mini/
├── app.js/json/wxss          # 应用入口
├── project.config.json        # 项目配置
├── sitemap.json               # 站点地图
├── assets/icons/              # TabBar图标
├── pages/                     # 页面
│   ├── index/                 # 首页（LBS定位+仓库匹配+商品推荐）
│   ├── category/              # 分类（左导航+右列表+排序）
│   ├── product/               # 商品详情
│   ├── cart/                  # 购物车
│   ├── order/create           # 创建订单
│   ├── order/list             # 订单列表
│   ├── order/detail           # 订单详情
│   ├── address/list           # 地址管理
│   ├── address/edit           # 编辑地址
│   ├── mine/                  # 个人中心
│   ├── search/                # 搜索
│   └── coupon/                # 优惠券
├── components/                # 自定义组件
│   ├── product-card/          # 商品卡片
│   ├── cart-bar/              # 购物车浮窗
│   ├── order-card/            # 订单卡片
│   ├── coupon-card/           # 优惠券卡片
│   ├── empty-state/           # 空状态
│   └── price-bar/             # 底部价格栏
├── utils/                     # 工具函数
│   ├── api.js                 # 云函数调用封装
│   ├── location.js            # LBS定位封装
│   ├── cart.js                # 购物车本地管理
│   ├── auth.js                # 登录授权封装
│   └── util.js                # 通用工具
├── cloudfunctions/            # 云函数
│   ├── getNearestWarehouse/   # 匹配最近仓库（Haversine）
│   ├── getProducts/           # 商品列表（分页+排序+搜索）
│   ├── getProductDetail/      # 商品详情
│   ├── createOrder/           # 创建订单（事务）
│   ├── getOrders/             # 订单列表
│   ├── getOrderDetail/        # 订单详情
│   ├── updateOrderStatus/     # 更新订单状态
│   ├── getUserInfo/           # 用户信息+会员等级
│   ├── getCoupons/            # 优惠券
│   └── manageAddress/         # 地址管理
└── scripts/
    ├── init-data.js           # Mock数据生成脚本
    └── mock-data/             # 生成的JSON数据
        ├── mock-warehouses.json   (30条)
        ├── mock-products.json     (55条)
        ├── mock-categories.json   (6条)
        └── mock-inventory.json    (1650条)
```

## 设计规范
- 主背景色: `#1A1A2E`
- 次背景色: `#16213E`
- 卡片背景: `#1E2A4A`
- 强调色（金色）: `#D4A574`
- 浅金色: `#E8D5B7`
- 主文字: `#FFFFFF`
- 辅助文字: `#A0A0B8`
- 价格单位：分（显示时 /100 转元）

## 核心功能
- LBS定位 → 匹配最近前置仓（3km内+营业时间）
- 购物车存本地Storage（未登录可加购）
- 订单创建使用数据库事务（库存验证+扣减+优惠券核销）
- 满49元免5元配送费
- 会员等级：普通/银牌/金牌/钻石（按消费总额）
