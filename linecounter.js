#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

// Configuration constants
const DEFAULT_EXTENSIONS = ['.js', '.ts'];
const DEFAULT_THRESHOLD = 250;
const EXCLUDED_DIRECTORIES = [
  'node_modules', 'dist', 'build', '.git',
  '.next', '.nuxt', 'coverage', '.nyc_output'
];

// ANSI color codes
const COLORS = {
  RED: '\x1b[31m',
  RESET: '\x1b[0m'
};

// File operations
class FileAnalyzer {
  static countLines(filePath) {
    try {
      const content = fs.readFileSync(filePath, 'utf8');
      return content.split('\n').length;
    } catch (error) {
      return 0;
    }
  }

  static shouldIncludeFile(filePath, extensions) {
    const ext = path.extname(filePath).toLowerCase();
    return extensions.includes(ext);
  }

  static shouldExcludeDirectory(dirName) {
    return EXCLUDED_DIRECTORIES.includes(dirName);
  }
}

// Display utilities
class DisplayFormatter {
  static colorizeLineCount(lines, threshold) {
    if (lines > threshold) {
      return `${COLORS.RED}(${lines} lines)${COLORS.RESET}`;
    }
    return `(${lines} lines)`;
  }

  static printTree(stats, options, indent = '', isLast = true) {
    const connector = isLast ? '└── ' : '├── ';
    const lineInfo = stats.isDirectory ?
      `(${stats.lines} lines)` :
      this.colorizeLineCount(stats.lines, options.threshold);

    console.log(`${indent}${connector}${stats.path} ${lineInfo}`);

    if (stats.children && stats.children.length > 0) {
      const newIndent = indent + (isLast ? '    ' : '│   ');
      stats.children.forEach((child, index) => {
        const isChildLast = index === stats.children.length - 1;
        this.printTree(child, options, newIndent, isChildLast);
      });
    }
  }
}

// Directory analysis
class DirectoryAnalyzer {
  static analyze(dirPath, options) {
    const stats = {
      path: path.basename(dirPath),
      lines: 0,
      isDirectory: true,
      children: []
    };

    try {
      const entries = fs.readdirSync(dirPath, { withFileTypes: true });

      for (const entry of entries) {
        const fullPath = path.join(dirPath, entry.name);

        if (entry.isDirectory()) {
          if (!entry.name.startsWith('.') && !FileAnalyzer.shouldExcludeDirectory(entry.name)) {
            const subStats = this.analyze(fullPath, options);
            if (subStats.lines > 0 || (subStats.children && subStats.children.length > 0)) {
              stats.children.push(subStats);
              stats.lines += subStats.lines;
            }
          }
        } else if (entry.isFile() && FileAnalyzer.shouldIncludeFile(entry.name, options.extensions)) {
          const lines = FileAnalyzer.countLines(fullPath);
          stats.children.push({
            path: entry.name,
            lines: lines,
            isDirectory: false
          });
          stats.lines += lines;
        }
      }
    } catch (error) {
      console.error(`Error reading directory ${dirPath}:`, error.message);
    }

    return stats;
  }
}

// Command line argument parsing
class ArgumentParser {
  static parse() {
    const args = process.argv.slice(2);
    let targetPath = process.cwd();
    const options = {
      extensions: [...DEFAULT_EXTENSIONS],
      showTotals: true,
      threshold: DEFAULT_THRESHOLD
    };

    for (let i = 0; i < args.length; i++) {
      const arg = args[i];

      if (arg === '--extensions' || arg === '-e') {
        if (i + 1 < args.length) {
          options.extensions = args[i + 1].split(',').map(ext =>
            ext.startsWith('.') ? ext : `.${ext}`
          );
          i++;
        }
      } else if (arg === '--threshold' || arg === '-t') {
        if (i + 1 < args.length) {
          const threshold = parseInt(args[i + 1]);
          if (!isNaN(threshold) && threshold > 0) {
            options.threshold = threshold;
          }
          i++;
        }
      } else if (arg === '--help' || arg === '-h') {
        this.showHelp();
        process.exit(0);
      } else if (!arg.startsWith('-')) {
        targetPath = path.resolve(arg);
      }
    }

    return { targetPath, options };
  }

  static showHelp() {
    console.log(`
Usage: linecounter [path] [options]

Options:
  -e, --extensions <ext1,ext2>  File extensions to count (default: js,ts)
  -t, --threshold <number>      Line count threshold for red highlighting (default: 250)
  -h, --help                    Show this help message

Examples:
  linecounter                   Count lines in current directory
  linecounter ./src            Count lines in ./src directory
  linecounter -e js,ts,jsx     Count only .js, .ts, and .jsx files
  linecounter -t 100           Highlight files with more than 100 lines in red

Excluded directories: ${EXCLUDED_DIRECTORIES.join(', ')}
`);
  }
}

// Application controller
class LineCounter {
  static validatePath(targetPath) {
    if (!fs.existsSync(targetPath)) {
      console.error(`Error: Path "${targetPath}" does not exist`);
      process.exit(1);
    }

    if (!fs.statSync(targetPath).isDirectory()) {
      console.error(`Error: Path "${targetPath}" is not a directory`);
      process.exit(1);
    }
  }

  static run() {
    const { targetPath, options } = ArgumentParser.parse();

    this.validatePath(targetPath);

    console.log(`Analyzing ${targetPath} for files with extensions: ${options.extensions.join(', ')}`);
    console.log(`Files with more than ${options.threshold} lines will be highlighted in red\n`);

    const stats = DirectoryAnalyzer.analyze(targetPath, options);
    DisplayFormatter.printTree(stats, options);

    console.log(`\nTotal lines of code: ${stats.lines}`);
  }
}

// Entry point
if (require.main === module) {
  LineCounter.run();
}
