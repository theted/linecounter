# LineCounter

A simple command-line tool for counting lines of code in directories with configurable options and tree-style visualization.

## Features

- **Tree-style output**: Displays directory structure with line counts
- **Configurable file extensions**: Choose which file types to count
- **Smart filtering**: Automatically excludes common build/dependency directories
- **Visual highlighting**: Files exceeding a threshold are highlighted in red
- **Cross-platform**: Works on Windows, macOS, and Linux

## Installation

1. Clone this repository or download `linecounter.js`
2. Make sure you have Node.js installed
3. Make the script executable (Unix/macOS): `chmod +x linecounter.js`

## Usage

### Basic Usage

```bash
# Count lines in current directory
./linecounter.js

# Count lines in specific directory
./linecounter.js /path/to/project

# Or use node directly
node linecounter.js ./src
```

### Configuration Options

```bash
# Specify file extensions to count
./linecounter.js -e js,ts,jsx,tsx

# Set custom threshold for red highlighting
./linecounter.js -t 100

# Combine options
./linecounter.js ./src -e py,js -t 500

# Show help
./linecounter.js --help
```

### Examples

#### Count JavaScript and TypeScript files

```bash
./linecounter.js -e js,ts
```

Output:

```
Analyzing /home/user/project for files with extensions: .js, .ts
Files with more than 250 lines will be highlighted in red

└── project (1205 lines)
    ├── src (980 lines)
    │   ├── components (450 lines)
    │   │   ├── Header.js (45 lines)
    │   │   ├── Footer.js (32 lines)
    │   │   └── UserProfile.js (373 lines)
    │   ├── utils (230 lines)
    │   │   ├── helpers.js (120 lines)
    │   │   └── api.js (110 lines)
    │   └── app.js (300 lines)
    └── tests (225 lines)
        ├── unit (150 lines)
        └── integration (75 lines)

Total lines of code: 1205
```

#### Highlight files with more than 100 lines

```bash
./linecounter.js -t 100
```

Files with more than 100 lines will be shown in red.

#### Count multiple file types

```bash
./linecounter.js -e js,ts,jsx,tsx,vue
```

## Automatically Excluded Directories

The tool automatically excludes these common directories:

- `node_modules`
- `dist`
- `build`
- `.git`
- `.next`
- `.nuxt`
- `coverage`
- `.nyc_output`

## Command Line Options

| Option         | Short | Description                               | Default |
| -------------- | ----- | ----------------------------------------- | ------- |
| `--extensions` | `-e`  | Comma-separated list of file extensions   | `js,ts` |
| `--threshold`  | `-t`  | Line count threshold for red highlighting | `250`   |
| `--help`       | `-h`  | Show help message                         | -       |

## File Extension Format

Extensions can be specified with or without the leading dot:

- `js,ts` (recommended)
- `.js,.ts` (also works)

## Examples for Different Languages

### Web Development

```bash
# Frontend projects
./linecounter.js -e js,ts,jsx,tsx,vue,svelte

# Full-stack with styles
./linecounter.js -e js,ts,jsx,tsx,css,scss,less
```

### Backend Development

```bash
# Node.js project
./linecounter.js -e js,ts,json

# Python project
./linecounter.js -e py,pyx

# Go project
./linecounter.js -e go

# Rust project
./linecounter.js -e rs
```

## Output Format

The tool displays results in a tree format where:

- **Directories** show total lines from all included files
- **Files** show individual line counts
- **Red highlighting** indicates files exceeding the threshold
- **Total** is displayed at the bottom

## Use Cases

- **Code reviews**: Quickly identify large files that might need refactoring
- **Project analysis**: Get an overview of codebase size and structure
- **Migration planning**: Understand the scope of code that needs to be migrated
- **Refactoring**: Find files that exceed your team's size guidelines
- **Documentation**: Include code metrics in project documentation

## Contributing

Feel free to submit issues and enhancement requests!

## License

This project is open source and available under the [MIT License](LICENSE).
