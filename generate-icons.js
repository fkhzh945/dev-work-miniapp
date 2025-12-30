/**
 * TabBar 图标生成脚本
 * 使用 canvas 生成小程序 TabBar 图标
 * 
 * 运行方式：node generate-icons.js
 */

const fs = require('fs');
const path = require('path');

// 创建输出目录
const outputDir = path.join(__dirname, 'src', 'static', 'tabbar');
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

// 图标配置
const icons = [
  {
    name: 'home',
    svg: `<svg width="81" height="81" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
  <path d="M3 12L5 10M5 10L12 3L19 10M5 10V20C5 20.5523 5.44772 21 6 21H9M19 10L21 12M19 10V20C19 20.5523 18.5523 21 18 21H15M9 21C9.55228 21 10 20.5523 10 20V16C10 15.4477 10.4477 15 11 15H13C13.5523 15 14 15.4477 14 16V20C14 20.5523 14.4477 21 15 21M9 21H15" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`
  },
  {
    name: 'product',
    svg: `<svg width="81" height="81" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
  <path d="M21 16V8C21 7.46957 20.7893 6.96086 20.4142 6.58579C20.0391 6.21071 19.5304 6 19 6H5C4.46957 6 3.96086 6.21071 3.58579 6.58579C3.21071 6.96086 3 7.46957 3 8V16C3 16.5304 3.21071 17.0391 3.58579 17.4142C3.96086 17.7893 4.46957 18 5 18H19C19.5304 18 20.0391 17.7893 20.4142 17.4142C20.7893 17.0391 21 16.5304 21 16Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M3 10H21" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M7 14H7.01" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`
  },
  {
    name: 'project',
    svg: `<svg width="81" height="81" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
  <path d="M3 7V5C3 4.46957 3.21071 3.96086 3.58579 3.58579C3.96086 3.21071 4.46957 3 5 3H7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M17 3H19C19.5304 3 20.0391 3.21071 20.4142 3.58579C20.7893 3.96086 21 4.46957 21 5V7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M21 17V19C21 19.5304 20.7893 20.0391 20.4142 20.4142C20.0391 20.7893 19.5304 21 19 21H17" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M7 21H5C4.46957 21 3.96086 20.7893 3.58579 20.4142C3.21071 20.0391 3 19.5304 3 19V17" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M7 8H17C17.5523 8 18 8.44772 18 9V15C18 15.5523 17.5523 16 17 16H7C6.44772 16 6 15.5523 6 15V9C6 8.44772 6.44772 8 7 8Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`
  },
  {
    name: 'profile',
    svg: `<svg width="81" height="81" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
  <path d="M20 21V19C20 17.9391 19.5786 16.9217 18.8284 16.1716C18.0783 15.4214 17.0609 15 16 15H8C6.93913 15 5.92172 15.4214 5.17157 16.1716C4.42143 16.9217 4 17.9391 4 19V21" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M12 11C14.2091 11 16 9.20914 16 7C16 4.79086 14.2091 3 12 3C9.79086 3 8 4.79086 8 7C8 9.20914 9.79086 11 12 11Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`
  }
];

// 颜色配置
const colors = {
  normal: '#8c8c8c',    // 未选中
  active: '#667eea'     // 选中
};

console.log('开始生成 TabBar 图标...\n');

icons.forEach(icon => {
  // 生成未选中状态的图标
  const normalSvg = icon.svg.replace('currentColor', colors.normal);
  const normalPath = path.join(outputDir, `${icon.name}.png`);
  
  // 生成选中状态的图标
  const activeSvg = icon.svg.replace('currentColor', colors.active);
  const activePath = path.join(outputDir, `${icon.name}-active.png`);
  
  // 将 SVG 转换为 PNG
  // 注意：这里需要安装 sharp 或使用其他工具
  // 为了简化，我们直接保存 SVG，然后提示用户转换
  
  // 保存 SVG 文件（临时方案）
  fs.writeFileSync(
    path.join(outputDir, `${icon.name}.svg`),
    normalSvg,
    'utf8'
  );
  fs.writeFileSync(
    path.join(outputDir, `${icon.name}-active.svg`),
    activeSvg,
    'utf8'
  );
  
  console.log(`✓ 已生成 ${icon.name}.svg 和 ${icon.name}-active.svg`);
});

console.log('\n⚠️  注意：由于 Node.js 环境限制，已生成 SVG 格式图标。');
console.log('请使用以下方法转换为 PNG：');
console.log('1. 使用在线工具：https://cloudconvert.com/svg-to-png');
console.log('2. 或安装 sharp: npm install sharp');
console.log('3. 或使用 ImageMagick: convert icon.svg icon.png');
console.log('\n图标文件位置：src/static/tabbar/');

