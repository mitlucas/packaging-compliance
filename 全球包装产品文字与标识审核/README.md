# 全球包装产品文字与标识审核 · 静态展示站

> 五阶段服务框架 + 三大支柱的完整文档站 — 纯 HTML / CSS / JS,无后端依赖。

## 📁 目录结构

```
D:\全球包装产品文字与标识审核\
├── index.html              # 主页:三支柱 + 五阶段导览 + 7 法规快速导览
├── phases.html             # 五阶段详情(交付物、关键里程碑)
├── regulations.html        # 7 大法规市场详情(美/欧/德/英/加/中东/儿童)
├── report.html             # 试审报告样例(完整四段式 + 风险点 + 整改建议)
├── template.html           # 审查表模板(字段定义 + JSON 示例)
├── assets/
│   ├── css/style.css       # 主样式(深 teal 配色 + 响应式)
│   └── js/main.js          # 移动端菜单 + 平滑滚动
└── README.md               # 本文档
```

## 🎨 视觉风格

- **配色**:深 teal (#0F766E) + 深蓝 (#1E40AF) + 琥珀 (#F59E0B 风险强调)
- **字体**:系统字体栈(PingFang SC / Microsoft YaHei)
- **布局**:卡片式 + 时间线 + 表格
- **响应式**:桌面 / 平板 / 手机三档断点

## 🚀 启动方式

### 方法 1:直接打开

```powershell
start D:\全球包装产品文字与标识审核\index.html
```

### 方法 2:本地 HTTP 服务器(推荐)

```powershell
cd D:\全球包装产品文字与标识审核
python -m http.server 8000
# 访问 http://localhost:8000
```

### 方法 3:VS Code Live Server

右键 `index.html` → Open with Live Server

## 📋 各页面内容

### index.html — 总览
- Hero 区域(品牌定位)
- 三大支柱(知识 / 报告 / 工具)
- 五阶段路径时间线
- 7 大法规市场快速导览
- 框架总结表

### phases.html — 五阶段
- 阶段一:验证 + 知识库搭建
- 阶段二:产品化(快审服务)
- 阶段三:工具化(用户自助)
- 阶段四:渠道搭建
- 阶段五:规模化运营
- 阶段速查表(红/黄/绿风险等级标签)

### regulations.html — 法规库
- 🇺🇸 美国 CPSC / FTC / Prop 65
- 🇪🇺 欧盟 CE + PPWD + REACH
- 🇩🇪 德国 VerpackG
- 🇬🇧 英国 UKCA + EPR
- 🇨🇦 加拿大 CCPSA + 双语
- 🇦🇪 中东(UAE)GSO / ESMA
- 🧒 儿童产品(跨市场)EN 71 / ASTM F963

每个法规页面含:核心机构、适用类目、核心要求、更新频率、可靠性评级、最常见违规点。

### report.html — 报告样例
完整四段式试审报告样例(儿童塑料积木套装):
1. 产品基本信息
2. 风险点清单(6 个风险点,高/中/低三级 + 法条引用)
3. 整改建议(紧急 / 常规 / 建议三级)
4. 免责声明

### template.html — 审查表模板
- 字段清单(product_name / asin_or_url / target_market / ...)
- 五大核查维度(marking_completeness / warning_labels / recycling_marks / material_compliance / language_requirements)
- 风险评估字段(risk_level / fix_priority / risk_items)
- 完整 JSON 示例

## 🔧 自定义

### 修改配色
编辑 `assets/css/style.css` 的 `:root` 变量:

```css
:root {
  --primary: #0F766E;      /* 主色 - 深 teal */
  --secondary: #1E40AF;    /* 辅色 - 深蓝 */
  --accent: #F59E0B;       /* 风险强调 - 琥珀 */
  --danger: #DC2626;       /* 红色 - 高风险 */
  ...
}
```

### 添加新法规
在 `regulations.html` 复制现有 `.reg-card` 区块,修改内容即可。也可以创建子页面(如 `regulations-us.html`)+ 在导航栏加入。

### 部署到服务器
整个目录上传到任意静态服务器即可:
- Nginx:`location / { root ...; }`
- GitHub Pages:push 到 `gh-pages` 分支
- 对象存储:阿里云 OSS / 腾讯云 COS / AWS S3 都支持静态网站托管

## 📞 联系方式

- 项目路径:`D:\全球包装产品文字与标识审核`
- 框架版本:v1.0
- 最后更新:2026-08-13
- 兼容性:现代浏览器(Chrome / Edge / Firefox / Safari)

## ⚠️ 免责声明

本框架文档仅作合规建议与业务规划参考,不构成法律意见。
具体合规判断以目标市场监管部门官方判定为准。