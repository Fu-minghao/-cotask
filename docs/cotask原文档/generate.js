// 软著源代码文档生成脚本
// 格式：前30页 + 后30页，每页50行，去掉空行和注释

const fs = require('fs');
const path = require('path');

const LINES_PER_PAGE = 50;
const TOTAL_PAGES = 60; // 前30 + 后30
const FRONT_PAGES = 30;
const BACK_PAGES = 30;

const SOFTWARE_NAME = 'CoTask校园小组作业协作管理平台';
const VERSION = 'V1.0';

// 收集所有源文件
function collectFiles(dir, exts) {
  const results = [];
  const items = fs.readdirSync(dir, { withFileTypes: true });
  for (const item of items) {
    const fullPath = path.join(dir, item.name);
    if (item.isDirectory() && item.name !== 'node_modules' && item.name !== '__tests__') {
      results.push(...collectFiles(fullPath, exts));
    } else if (item.isFile() && exts.some(ext => item.name.endsWith(ext))) {
      results.push(fullPath);
    }
  }
  return results;
}

// 去掉空行和注释
function cleanLines(content, filePath) {
  const lines = content.split('\n');
  const cleaned = [];
  let inBlockComment = false;

  for (let line of lines) {
    // 块注释处理
    if (inBlockComment) {
      if (line.includes('*/')) {
        inBlockComment = false;
        line = line.substring(line.indexOf('*/') + 2);
      } else {
        continue;
      }
    }

    let trimmed = line.trim();

    // 跳过空行
    if (!trimmed) continue;

    // 跳过纯注释行
    if (trimmed.startsWith('//')) continue;
    if (trimmed.startsWith('/*') && !trimmed.includes('*/')) {
      inBlockComment = true;
      continue;
    }
    if (trimmed.startsWith('/*') && trimmed.endsWith('*/')) continue;
    if (trimmed.startsWith('*')) continue;

    // 去掉行尾注释（简单处理，避免误伤字符串中的 //）
    // 只处理明显的情况
    const commentIdx = trimmed.indexOf('//');
    if (commentIdx > 0 && trimmed[commentIdx - 1] !== ':' && trimmed[commentIdx - 1] !== "'") {
      trimmed = trimmed.substring(0, commentIdx).trim();
    }

    if (trimmed) cleaned.push(trimmed);
  }

  return cleaned;
}

// 主流程
const srcDirs = [
  'packages/shared/src',
  'packages/server/src',
  'packages/web/src',
];

let allLines = [];

for (const dir of srcDirs) {
  const fullDir = path.resolve(__dirname, '..', dir);
  if (!fs.existsSync(fullDir)) continue;
  const files = collectFiles(fullDir, ['.ts', '.tsx']);
  files.sort(); // 按文件路径排序

  for (const file of files) {
    const relPath = path.relative(path.resolve(__dirname, '..'), file).replace(/\\/g, '/');
    const content = fs.readFileSync(file, 'utf-8');
    const lines = cleanLines(content, relPath);

    // 添加文件分隔注释
    allLines.push(`// ========== ${relPath} ==========`);
    allLines.push('');
    allLines.push(...lines);
    allLines.push('');
  }
}

console.log(`总代码行数: ${allLines.length}`);

const linesPerPage = LINES_PER_PAGE;
const frontLines = allLines.slice(0, FRONT_PAGES * linesPerPage);
const backLines = allLines.slice(Math.max(0, allLines.length - BACK_PAGES * linesPerPage));

// 生成文档内容
function formatPages(lines, startPage) {
  const pages = [];
  for (let i = 0; i < lines.length; i += linesPerPage) {
    const pageNum = startPage + Math.floor(i / linesPerPage) + 1;
    const pageLines = lines.slice(i, i + linesPerPage);
    const pageContent = pageLines.join('\n');
    pages.push(
      `${SOFTWARE_NAME}  ${VERSION}  源代码  第${pageNum}页\n` +
      `${'─'.repeat(80)}\n` +
      pageContent + '\n' +
      `${'─'.repeat(80)}`
    );
  }
  return pages.join('\n\n');
}

const frontContent = formatPages(frontLines, 0);
const backContent = formatPages(backLines, FRONT_PAGES);

const doc = `${'═'.repeat(80)}
${SOFTWARE_NAME} 源代码文档
${'═'.repeat(80)}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
                        前 30 页（第1-30页）
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

${frontContent}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
                        后 30 页（第31-60页）
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

${backContent}
`;

fs.writeFileSync(path.join(__dirname, '源代码文档.txt'), doc, 'utf-8');
console.log('生成完成: 源代码文档.txt');
console.log(`前30页行数: ${frontLines.length}`);
console.log(`后30页行数: ${backLines.length}`);
