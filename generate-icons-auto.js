/**
 * 自动生成 TabBar 图标
 * 使用 Canvas API 生成 PNG 图标
 * 
 * 需要安装: npm install canvas
 * 运行: node generate-icons-auto.js
 */

const fs = require('fs');
const path = require('path');

// 检查是否安装了 canvas
let canvas;
try {
  canvas = require('canvas');
} catch (e) {
  console.error('❌ 未安装 canvas 模块');
  console.log('请运行: npm install canvas');
  console.log('或者使用 generate-icons.html 在浏览器中生成图标');
  process.exit(1);
}

const { createCanvas } = canvas;

// 创建输出目录
const outputDir = path.join(__dirname, 'src', 'static', 'tabbar');
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

// 图标路径数据（SVG path）
const icons = {
  home: 'M3 12L5 10M5 10L12 3L19 10M5 10V20C5 20.5523 5.44772 21 6 21H9M19 10L21 12M19 10V20C19 20.5523 18.5523 21 18 21H15M9 21C9.55228 21 10 20.5523 10 20V16C10 15.4477 10.4477 15 11 15H13C13.5523 15 14 15.4477 14 16V20C14 20.5523 14.4477 21 15 21M9 21H15',
  product: 'M21 16V8C21 7.46957 20.7893 6.96086 20.4142 6.58579C20.0391 6.21071 19.5304 6 19 6H5C4.46957 6 3.96086 6.21071 3.58579 6.58579C3.21071 6.96086 3 7.46957 3 8V16C3 16.5304 3.21071 17.0391 3.58579 17.4142C3.96086 17.7893 4.46957 18 5 18H19C19.5304 18 20.0391 17.7893 20.4142 17.4142C20.7893 17.0391 21 16.5304 21 16ZM3 10H21M7 14H7.01',
  project: 'M7 8H17C17.5523 8 18 8.44772 18 9V15C18 15.5523 17.5523 16 17 16H7C6.44772 16 6 15.5523 6 15V9C6 8.44772 6.44772 8 7 8Z',
  profile: 'M20 21V19C20 17.9391 19.5786 16.9217 18.8284 16.1716C18.0783 15.4214 17.0609 15 16 15H8C6.93913 15 5.92172 15.4214 5.17157 16.1716C4.42143 16.9217 4 17.9391 4 19V21M12 11C14.2091 11 16 9.20914 16 7C16 4.79086 14.2091 3 12 3C9.79086 3 8 4.79086 8 7C8 9.20914 9.79086 11 12 11Z'
};

const colors = {
  normal: '#8c8c8c',
  active: '#667eea'
};

function drawIcon(iconName, color) {
  const canvas = createCanvas(81, 81);
  const ctx = canvas.getContext('2d');
  const pathData = icons[iconName];
  
  // 清空画布（透明背景）
  ctx.clearRect(0, 0, 81, 81);
  
  // 计算缩放和居中（viewBox: 0 0 24 24）
  const viewBoxSize = 24;
  const scale = Math.min(81 / viewBoxSize, 81 / viewBoxSize) * 0.7;
  const offsetX = (81 - viewBoxSize * scale) / 2;
  const offsetY = (81 - viewBoxSize * scale) / 2;
  
  // 绘制图标
  ctx.save();
  ctx.translate(offsetX, offsetY);
  ctx.scale(scale, scale);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  
  // 解析并绘制路径
  // 注意：这里需要将 SVG path 转换为 Canvas path
  // 简化处理：直接使用路径字符串
  const path = new Path2D(pathData);
  ctx.stroke(path);
  ctx.restore();
  
  return canvas;
}

function generateIcon(iconName, state) {
  const color = colors[state];
  const canvas = drawIcon(iconName, color);
  const filename = state === 'active' ? `${iconName}-active.png` : `${iconName}.png`;
  const filepath = path.join(outputDir, filename);
  
  const buffer = canvas.toBuffer('image/png');
  fs.writeFileSync(filepath, buffer);
  
  console.log(`✓ 已生成: ${filename}`);
}

console.log('开始生成 TabBar 图标...\n');

Object.keys(icons).forEach(iconName => {
  generateIcon(iconName, 'normal');
  generateIcon(iconName, 'active');
});

console.log(`\n✅ 所有图标已生成到: ${outputDir}`);
console.log('请重新构建项目查看效果！');

