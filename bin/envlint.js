#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { runEnvlint } from '../src/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const pkg = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'package.json'), 'utf8'));

function printHelp() {
  console.log(`envlint v${pkg.version} — Validate .env parity & catch leaked secrets

Usage:
  envlint [directory] [options]

Options:
  --only-env       Only validate .env against .env.example
  --only-secrets   Only scan source files for hardcoded secrets
  --strict         Exit with code 1 on warnings as well as errors
  --json           Output results as JSON
  -v, --version    Show version
  -h, --help       Show this help message
`);
}

function parseArgs(argv) {
  const options = {
    dir: '.',
    onlyEnv: false,
    onlySecrets: false,
    strict: false,
    json: false,
    help: false,
    version: false,
  };

  for (const arg of argv) {
    if (arg === '-h' || arg === '--help') options.help = true;
    else if (arg === '-v' || arg === '--version') options.version = true;
    else if (arg === '--only-env') options.onlyEnv = true;
    else if (arg === '--only-secrets') options.onlySecrets = true;
    else if (arg === '--strict') options.strict = true;
    else if (arg === '--json') options.json = true;
    else if (!arg.startsWith('-')) options.dir = arg;
    else {
      console.error(`Unknown option: ${arg}`);
      process.exit(2);
    }
  }

  return options;
}

const opts = parseArgs(process.argv.slice(2));

if (opts.help) {
  printHelp();
  process.exit(0);
}

if (opts.version) {
  console.log(pkg.version);
  process.exit(0);
}

const targetDir = path.resolve(opts.dir);
if (!fs.existsSync(targetDir) || !fs.statSync(targetDir).isDirectory()) {
  console.error(`Directory not found: ${targetDir}`);
  process.exit(2);
}

const result = runEnvlint(targetDir, {
  onlyEnv: opts.onlyEnv,
  onlySecrets: opts.onlySecrets,
});

if (opts.json) {
  console.log(JSON.stringify(result, null, 2));
} else {
  for (const issue of result.issues) {
    const tag = issue.severity === 'error' ? 'ERROR' : 'WARN ';
    console.log(`[${tag}] ${issue.file}:${issue.line} (${issue.rule}) ${issue.message}`);
  }
  console.log(
    `\nenvlint: ${result.summary.errors} error(s), ${result.summary.warnings} warning(s) across ${result.scannedFiles} scanned file(s).`
  );
}

const failed = result.summary.errors > 0 || (opts.strict && result.summary.warnings > 0);
process.exit(failed ? 1 : 0);
