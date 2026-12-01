#!/usr/bin/env node

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import process from 'node:process';
import { createInterface } from 'node:readline/promises';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const templateRoot = path.join(repoRoot, 'templates', 'core');
const validNodeKinds = new Set(['solution', 'project', 'module', 'workshop', 'research', 'learning', 'other']);

const requiredFiles = [
  'CLAUDE.md',
  'AGENTS.md',
  '.sos/sos.json',
  '.sos/sos-change.log',
  '.sos/README.md',
  '.sos/context/PM.md',
  '.sos/context/STONE.md',
  '.sos/context/ACTORS.md',
  '.sos/context/TOOLS.md',
  '.sos/context/WORKFLOW.md',
  '.sos/templates/adr.md',
  '.sos/frameworks/agentic-sdlc/manifest.json',
  '.sos/frameworks/agentic-sdlc/README.md',
  '.sos/frameworks/bridge-mode/README.md',
  '.sos/frameworks/mission-control/README.md',
  '.claude/PM.md',
  '.claude/STONE.md',
  '.claude/ACTORS.md',
  '.claude/TOOLS.md',
  '.claude/WORKFLOW.md',
  '.claude/skills/sos/SKILL.md',
  '.claude/commands/sos/assistant.md',
  '.claude/commands/sos/help.md',
  '.claude/commands/sos/about.md',
  '.claude/commands/sos/init.md',
  '.claude/commands/sos/summary.md',
  '.claude/commands/sos/audit.md',
  '.claude/commands/sos/tools.md',
  '.claude/commands/sos/ingest.md',
  '.claude/commands/sos/migrate.md',
  '.claude/commands/sos/vault-process.md',
  '.claude/commands/sos/vault-summary.md',
  '.claude/commands/sos/archive.md',
  '.claude/commands/sos/unarchive.md',
  '.claude/commands/sos/context-export.md',
  '.claude/commands/sos/context-import.md',
  '.claude/commands/sos/session-close.md',
  '.claude/commands/sos/spec.md',
  '.claude/commands/sos/presentation-generate.md',
  '.claude/sos/sos.json',
  '.claude/sos/VERSION.md',
  '.claude/sos/COMMANDS.md',
  '.claude/sos/ASSISTANT.md',
  '.claude/sos/SOS-VISUAL.html',
  '.claude/sos/SCHEMA.md',
  '.claude/sos/TOOLKITS.md',
  '.claude/sos/template/concept-binding.md',
  '.claude/sos/produce/presentation/README.md',
  '.claude/sos/produce/presentation/house-style.md',
  '.claude/sos/produce/presentation/output-styles.md',
  '.claude/sos/produce/presentation/manifest-template.md',
  '.claude/sos/scripts/README.md',
  '.claude/sos/scripts/sos-summary.ps1',
  '.claude/sos/scripts/sos-audit.ps1',
  '.claude/sos/scripts/sos-migrate-assess.ps1',
  '.claude/sos/export/SOS-BUILDER.md',
  '.claude/sos/export/SOS-INSTALL.md'
];

const appliedProjectRequiredFiles = [
  'docs/projecting/README.md',
  'docs/projecting/plan.md',
  'docs/projecting/phases.md',
  'docs/projecting/workstreams.md',
  'docs/projecting/status.md',
  'docs/projecting/risks.md',
  'specs/README.md'
];

const requiredDirs = [
  '.sos',
  '.sos/context',
  '.sos/templates',
  '.sos/frameworks',
  '.sos/frameworks/agentic-sdlc',
  '.sos/frameworks/bridge-mode',
  '.sos/frameworks/mission-control',
  '.claude/sos',
  '.claude/sos/scripts',
  '.claude/sos/export',
  '.claude/sos/produce',
  '.claude/sos/produce/presentation',
  '.claude/commands/sos'
];

const appliedProjectRequiredDirs = [
  'docs/projecting',
  'specs'
];

const rootContextFileCandidates = [
  'README.md',
  'PRD.md',
  'CONTEXT.md',
  'BRIEF.md',
  'REQUIREMENTS.md',
  'SPEC.md'
];

const sosUserRequiredDirs = [
  'wiki',
  'skills',
  'workflows',
  'commands',
  'templates',
  'profiles'
];

const adapterShimTargets = {
  'AGENTS.md': '.sos/context/PM.md',
  'CLAUDE.md': '.sos/context/PM.md',
  '.claude/PM.md': '.sos/context/PM.md',
  '.claude/STONE.md': '.sos/context/STONE.md',
  '.claude/ACTORS.md': '.sos/context/ACTORS.md',
  '.claude/TOOLS.md': '.sos/context/TOOLS.md',
  '.claude/WORKFLOW.md': '.sos/context/WORKFLOW.md'
};

const adapterShimBlockPattern = /<!-- SOS:BEGIN adapter-shim\b[\s\S]*?<!-- SOS:END adapter-shim -->/;

const gitignoreSosBlock = `\n# SolutionOS — private input lane (Git-ignored)\n# Material here is for local-only source material and should not be committed.\n/resources/\n`;

const gitignoreResourcePatterns = [
  /^\s*\/?resources\/?\s*$/m,
  /^\s*\*\*\/resources\/?\s*$/m,
  /^\s*\/?resources\/\*+\s*$/m
];

const pmRequiredReferences = [
  '.sos/context/STONE.md',
  '.sos/context/ACTORS.md',
  '.sos/context/TOOLS.md',
  '.sos/context/WORKFLOW.md',
  'docs/projecting',
  'specs',
  '.sos/system',
  '.sos/frameworks',
  '.claude/sos'
];

const adapterRequiredReferences = {
  'CLAUDE.md': ['.sos/context/PM.md'],
  'AGENTS.md': ['.sos/context/PM.md', '.claude/sos/COMMANDS.md'],
  '.claude/PM.md': ['.sos/context/PM.md']
};

const reservedVaultRegistryNames = new Set([
  'actor',
  'actors',
  'people',
  'person',
  'persons',
  'roster',
  'team',
  'teams',
  'stakeholder',
  'stakeholders',
  'stakeholder-register',
  'stakeholder-registry'
]);

const semanticCandidateStoplist = new Set([
  'ACTORS',
  'AGENTS',
  'API',
  'CLI',
  'CLAUDE',
  'COMMANDS',
  'Claude Code',
  'Codex',
  'Current SOS Version',
  'Git',
  'GitHub',
  'JSON',
  'KB',
  'MCP',
  'Node',
  'PM',
  'PowerShell',
  'README',
  'Read-only SOS',
  'SCHEMA',
  'SOS',
  'SOS CLI',
  'STONE',
  'SolutionOS',
  'TOOLS',
  'WORKFLOW',
  'YAML'
].map((term) => term.toLowerCase()));

const archiveManifestColumns = ['Path', 'Kind', 'Period', 'Status', 'Processed Into', 'Hash', 'Notes'];

const archiveCandidateNamePattern = /(^|[-_. ])(?:19\d{2}|20\d{2}|q[1-4]|emails?|correspondence|meetings?|minutes|archive|archived|history|historical|temp|tmp|old|legacy)([-_. ]|$)/i;

const archiveCandidateExcludedRoots = new Set([
  '.git',
  '.backlog',
  '.claude',
  'node_modules',
  'templates',
  'vault',
  'coverage',
  'dist',
  'build'
]);

main().catch((error) => {
  console.error(`sos: ${error.message}`);
  process.exit(1);
});

async function main() {
  const [command = 'help', ...argv] = process.argv.slice(2);
  const options = parseOptions(argv);

  switch (command) {
    case 'help':
    case '--help':
    case '-h':
      printHelp();
      return;
    case 'version':
    case '--version':
    case '-v':
      console.log(getPackageVersion());
      return;
    case 'install':
      await installCommand(options);
      return;
    case 'audit':
      auditCommand(options);
      return;
    case 'status':
    case 'summary':
      statusCommand(options);
      return;
    case 'skills-list':
    case 'skills':
      skillsListCommand(options);
      return;
    case 'migrate':
    case 'migrate-assess':
      migrateAssessCommand(options);
      return;
    default:
      throw new Error(`unknown command "${command}". Run "sos help".`);
  }
}

function parseOptions(argv) {
  const options = {
    target: process.cwd(),
    nodeKind: 'project',
    nodeName: '',
    force: false,
    dryRun: false,
    apply: false,
    json: false,
    includeProducts: false,
    nodeKindProvided: false,
    nodeNameProvided: false
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];

    if (arg === '--target' || arg === '-t') {
      options.target = requireValue(argv, ++i, arg);
    } else if (arg === '--node-kind') {
      options.nodeKind = requireValue(argv, ++i, arg);
      options.nodeKindProvided = true;
    } else if (arg === '--node-name') {
      options.nodeName = requireValue(argv, ++i, arg);
      options.nodeNameProvided = true;
    } else if (arg === '--force') {
      options.force = true;
    } else if (arg === '--dry-run' || arg === '--preview') {
      options.dryRun = true;
    } else if (arg === '--yes' || arg === '--apply') {
      options.apply = true;
    } else if (arg === '--products') {
      options.includeProducts = true;
    } else if (arg === '--json') {
      options.json = true;
    } else {
      throw new Error(`unknown option "${arg}"`);
    }
  }

  if (!validNodeKinds.has(options.nodeKind)) {
    throw new Error(`invalid --node-kind "${options.nodeKind}"`);
  }

  if (options.dryRun && options.apply) {
    throw new Error('--dry-run/--preview cannot be combined with --yes/--apply');
  }

  if (options.includeProducts && options.json) {
    throw new Error('--products cannot be combined with --json');
  }

  options.target = path.resolve(options.target);
  if (!options.nodeName) {
    options.nodeName = path.basename(options.target) || 'SOS Node';
  }

  return options;
}

function requireValue(argv, index, flag) {
  const value = argv[index];
  if (!value || value.startsWith('-')) {
    throw new Error(`${flag} requires a value`);
  }
  return value;
}

function printHelp() {
  console.log(`SolutionOS CLI

Usage:
  sos install [--target .] [--node-kind project] [--dry-run] [--yes] [--products]
  sos audit [--target .] [--json]
  sos status [--target .] [--json]
  sos skills-list [--target .] [--json]
  sos migrate [--target .] [--json]
  sos version

Recommended flow:
  cd <project>
  sos install
  sos audit

The SOS tool is installed from GitHub or globally. The installer ensures ~/.sos-user exists and applies the local .sos node files for the current project.`);
}

async function installCommand(options) {
  options.approvedApply = options.apply;

  const existingMetadata = readProjectMetadata(options.target);
  if (!options.nodeKindProvided && existingMetadata?.node?.kind) {
    options.nodeKind = existingMetadata.node.kind;
  }
  if (!options.nodeNameProvided && existingMetadata?.node?.name) {
    options.nodeName = existingMetadata.node.name;
  }

  if (!fs.existsSync(templateRoot)) {
    throw new Error(`template root not found: ${templateRoot}`);
  }

  if (options.force) {
    throw new Error('sos install never overwrites existing files. --force is disabled; use a separate approved upgrade or repair flow for existing-file changes.');
  }

  const versionInfo = getVersionInfo(options.target);
  if (['project-newer-than-cli', 'metadata-unreadable', 'unknown', 'project-version-missing'].includes(versionInfo.ProjectVersionRelation)) {
    throw new Error(`refusing to install: project version state is "${versionInfo.ProjectVersionRelation}" (project: ${versionInfo.ProjectSosVersion || 'unknown'}, running CLI: ${versionInfo.RunningCliVersion}). Run sos audit/status and update the CLI if needed. No files were changed.`);
  }

  const created = [];
  const overwritten = [];
  const skipped = [];
  const planned = [];

  for (const sourcePath of listFiles(templateRoot)) {
    const relativePath = toPosix(path.relative(templateRoot, sourcePath));
    const destination = path.join(options.target, relativePath);

    if (fs.existsSync(destination)) {
      skipped.push(relativePath);
      continue;
    }

    planned.push(relativePath);
  }

  const proposalMode = options.dryRun ? 'preview' : options.apply ? 'apply' : 'proposal';
  const requiresApproval = !options.dryRun && !options.apply && planned.length > 0;

  const proposal = {
    Mode: proposalMode,
    TargetPath: options.target,
    TemplateRoot: templateRoot,
    ExistingSosInstalled: versionInfo.SosInstalled,
    LegacyClaudeSosInstalled: versionInfo.LegacyClaudeSosInstalled,
    SosUserHome: getSosUserHome(),
    ProjectSosVersion: versionInfo.ProjectSosVersion,
    RunningCliVersion: versionInfo.RunningCliVersion,
    ProjectVersionRelation: versionInfo.ProjectVersionRelation,
    ProjectAlreadyAtRunningVersion: versionInfo.ProjectVersionRelation === 'same',
    NodeName: options.nodeName,
    NodeKind: options.nodeKind,
    OverwritePolicy: 'never-overwrite-existing-files',
    ApprovalPolicy: 'prompt-or---yes-before-writing',
    RequiresApproval: requiresApproval,
    PlannedCreateCount: planned.length,
    CreatedCount: 0,
    OverwrittenCount: 0,
    SkippedExistingCount: skipped.length,
    MetadataUpdated: false,
    AdapterShimPolicy: 'append-or-update-sos-managed-block-only',
    ChangeLog: '.sos/sos-change.log'
  };

  if (options.dryRun || requiresApproval || planned.length === 0) {
    printResult(proposal, options.json);
    printList('Would create', planned, options.json);
    printList('Skipped existing', skipped, options.json);
  }

  if (options.dryRun) {
    const gitignoreCheck = checkGitignoreState(options.target);
    const rootHints = scanRootContextFiles(options.target);
    if (!options.json) {
      if (gitignoreCheck.action === 'would-append') {
        console.log(`\nWould append /resources/ entry to existing .gitignore (it is missing). Re-run without --dry-run and approve.`);
      }
      printRootContextHints(rootHints, true);
      console.log('\nPreview only. Re-run without --dry-run and approve the prompt, or use --yes after reviewing the plan.');
    }
    await installRegisteredProducts(options);
    return;
  }

  if (planned.length === 0) {
    const postInstall = await runPostInstallHooks(options);
    const metadataUpdated = updateProjectMetadata(options, []);
    if (!options.json) {
      console.log('\nNo missing SOS baseline files detected. No files were changed.');
      if (metadataUpdated) {
        console.log('SOS metadata updated.');
      }
      printPostInstallSummary(postInstall);
    }
    await installRegisteredProducts(options);
    return;
  }

  if (requiresApproval) {
    const approved = await getInstallApproval(planned.length, options);
    if (!approved) {
      if (!options.json) {
        console.log('\nNo files were changed. Re-run with --yes only after approving this missing-file install plan.');
      }
      return;
    }
    options.approvedApply = true;
  }

  fs.mkdirSync(options.target, { recursive: true });

  for (const relativePath of planned) {
    const sourcePath = path.join(templateRoot, ...relativePath.split('/'));
    const destination = path.join(options.target, ...relativePath.split('/'));
    fs.mkdirSync(path.dirname(destination), { recursive: true });
    fs.copyFileSync(sourcePath, destination);
    created.push(relativePath);
  }

  const metadataUpdated = updateProjectMetadata(options, created);

  const postInstall = await runPostInstallHooks(options);

  const result = {
    ...proposal,
    Mode: 'apply',
    RequiresApproval: false,
    CreatedCount: created.length,
    OverwrittenCount: overwritten.length,
    MetadataUpdated: metadataUpdated,
    SosUserHomeAction: postInstall.sosUser.action,
    AdapterShimActionCount: postInstall.adapterShims.changed.length,
    TaskAdapterNoticeCount: postInstall.taskAdapters.notices.length,
    ChangeLogAction: postInstall.changeLog.action,
    GitignoreAction: postInstall.gitignore.action,
    GitignoreReason: postInstall.gitignore.reason,
    RootContextFilesDetected: postInstall.rootContextFiles
  };

  printResult(result, options.json);
  printList('Created', created, options.json);
  printList('Overwritten', overwritten, options.json);
  printList('Skipped existing', skipped, options.json);
  if (!options.json) {
    printPostInstallSummary(postInstall);
  }
  await installRegisteredProducts(options);
}

async function installRegisteredProducts(options) {
  if (!options.includeProducts) {
    return;
  }

  const metadata = readProjectMetadata(options.target);
  if (!isSolutionLike(metadata)) {
    throw new Error('--products can only be used from a solution-control SOS node');
  }

  const report = getProductRepoReport(options.target, metadata);
  if (report.registered.length === 0) {
    console.log('\nNo registered product repos found in .sos/sos.json repo_relationships.products[].');
    printList('Nested repo candidates', report.candidates.map((candidate) => `${candidate.local_path} (register before applying product SOS)`), false);
    return;
  }

  for (const product of report.registered) {
    if (!product.localPath) {
      console.log(`\nProduct ${product.label}: remote-only entry; no local_path to update.`);
      continue;
    }
    if (!product.exists) {
      console.log(`\nProduct ${product.label}: local path not found: ${product.localPath}`);
      continue;
    }

    console.log(`\nProduct ${product.label}: applying SOS baseline at ${product.localPath}`);
    await installCommand({
      ...options,
      target: product.absolutePath,
      nodeKind: 'project',
      nodeName: product.name || product.id || path.basename(product.absolutePath),
      includeProducts: false,
      nodeKindProvided: true,
      nodeNameProvided: Boolean(product.name || product.id)
    });
  }
}

function updateProjectMetadata(options, created) {
  const sosJsonRelative = '.sos/sos.json';
  const sosJsonPath = path.join(options.target, ...sosJsonRelative.split('/'));
  if (!fs.existsSync(sosJsonPath)) {
    return false;
  }

  const metadata = JSON.parse(fs.readFileSync(sosJsonPath, 'utf8'));
  const isNewMetadata = created.includes(sosJsonRelative);
  let changed = false;
  const currentVersion = getPackageVersion();

  if (metadata.sos_version !== currentVersion) {
    metadata.sos_version = currentVersion;
    changed = true;
  }
  if (metadata.template_version !== currentVersion) {
    metadata.template_version = currentVersion;
    changed = true;
  }

  metadata.node = metadata.node || {};
  if ((isNewMetadata || options.nodeNameProvided) && metadata.node.name !== options.nodeName) {
    metadata.node.name = options.nodeName;
    changed = true;
  }
  if ((isNewMetadata || options.nodeKindProvided) && metadata.node.kind !== options.nodeKind) {
    metadata.node.kind = options.nodeKind;
    changed = true;
  }

  if (isNewMetadata || options.nodeKindProvided) {
    metadata.repo_relationships = metadata.repo_relationships || {};
    const expectedRole = options.nodeKind === 'solution' ? 'solution-control' : options.nodeKind === 'project' ? 'product' : metadata.repo_relationships.role;
    if (expectedRole && metadata.repo_relationships.role !== expectedRole) {
      metadata.repo_relationships.role = expectedRole;
      changed = true;
    }
  }

  if (changed) {
    fs.writeFileSync(sosJsonPath, `${JSON.stringify(metadata, null, 2)}\n`, 'utf8');
  }
  return changed;
}

async function runPostInstallHooks(options) {
  const sosUser = ensureSosUserHome(options);
  const adapterShims = ensureAdapterShims(options);
  const taskAdapters = detectTaskAdapters(options.target);
  const gitignore = await ensureResourcesInGitignore(options);
  const rootContextFiles = scanRootContextFiles(options.target);
  const changeLog = appendChangeLog(options, {
    sosUser,
    adapterShims,
    taskAdapters,
    gitignore,
    rootContextFiles
  });
  return { sosUser, adapterShims, taskAdapters, gitignore, rootContextFiles, changeLog };
}

function checkGitignoreState(targetPath) {
  const gitignorePath = path.join(targetPath, '.gitignore');
  if (!fs.existsSync(gitignorePath)) {
    return { action: 'absent', reason: 'no .gitignore at project root' };
  }
  const content = fs.readFileSync(gitignorePath, 'utf8');
  for (const pattern of gitignoreResourcePatterns) {
    if (pattern.test(content)) {
      return { action: 'already-present', reason: '/resources/ already ignored' };
    }
  }
  return { action: 'would-append', reason: '/resources/ entry missing from .gitignore' };
}

function canApplyInstallHooks(options) {
  return Boolean(options.apply || options.approvedApply);
}

function getSosUserHome() {
  return process.env.SOS_USER_HOME || path.join(os.homedir(), '.sos-user');
}

function getSosHome() {
  return process.env.SOS_HOME || path.join(os.homedir(), '.sos');
}

function ensureSosUserHome(options) {
  const home = getSosUserHome();
  const existed = fs.existsSync(home);
  const canWrite = canApplyInstallHooks(options);

  if (!canWrite) {
    return {
      action: existed ? 'already-present' : 'would-create',
      path: home
    };
  }

  fs.mkdirSync(home, { recursive: true });
  for (const dir of sosUserRequiredDirs) {
    fs.mkdirSync(path.join(home, dir), { recursive: true });
  }

  const readmePath = path.join(home, 'README.md');
  if (!fs.existsSync(readmePath)) {
    fs.writeFileSync(readmePath, `# SOS User Home\n\nThis private directory stores portable user-level SOS knowledge, skills, workflows, commands, templates, and profile preferences.\n\nThe SOS framework/runtime belongs in ~/.sos or the project .sos directory. Keep framework files out of this repo-backed user home.\n`, 'utf8');
  }

  const metadataPath = path.join(home, 'sos-user.json');
  if (!fs.existsSync(metadataPath)) {
    fs.writeFileSync(metadataPath, `${JSON.stringify({
      type: 'sos-user-home',
      schema_version: 1,
      created_by: 'solution-os',
      portable: true
    }, null, 2)}\n`, 'utf8');
  }

  const gitignorePath = path.join(home, '.gitignore');
  if (!fs.existsSync(gitignorePath)) {
    fs.writeFileSync(gitignorePath, `local.json\n.sos-backups/\nreports/\n`, 'utf8');
  }

  return {
    action: existed ? 'ensured' : 'created',
    path: home
  };
}

function ensureAdapterShims(options) {
  const changed = [];
  const planned = [];
  const skipped = [];
  const canWrite = canApplyInstallHooks(options);

  for (const [relativePath, target] of Object.entries(adapterShimTargets)) {
    const filePath = path.join(options.target, ...relativePath.split('/'));
    if (!fs.existsSync(filePath)) {
      skipped.push(`${relativePath}: missing`);
      continue;
    }

    const content = readText(filePath);
    const block = getAdapterShimBlock(relativePath, target);
    const nextContent = upsertAdapterShimBlock(content, block);

    if (nextContent === content) {
      skipped.push(`${relativePath}: current`);
      continue;
    }

    if (!canWrite) {
      planned.push(relativePath);
      continue;
    }

    fs.writeFileSync(filePath, nextContent, 'utf8');
    changed.push(relativePath);
  }

  return { changed, planned, skipped };
}

function getAdapterShimBlock(relativePath, target) {
  const label = relativePath === 'CLAUDE.md'
    ? 'Claude Code'
    : relativePath === 'AGENTS.md'
      ? 'Codex'
      : 'Claude-shaped compatibility';
  const commandVocabulary = relativePath === 'AGENTS.md'
    ? '\n\nFor SOS command vocabulary, use `.claude/sos/COMMANDS.md` while the Claude compatibility surface remains installed.'
    : '';

  return `<!-- SOS:BEGIN adapter-shim v${getPackageVersion()} -->\nThis project uses SolutionOS.\n\nRead \`${target}\` as the canonical SOS context for this file.${commandVocabulary}\n\nThis ${label} shim is version-controlled and may be updated by SOS, but only inside this managed block. Existing content outside the block must be preserved.\n<!-- SOS:END adapter-shim -->`;
}

function upsertAdapterShimBlock(content, block) {
  const normalized = content.replace(/\s+$/, '');
  if (adapterShimBlockPattern.test(content)) {
    return content.replace(adapterShimBlockPattern, block);
  }
  return `${normalized}\n\n${block}\n`;
}

function detectTaskAdapters(targetPath) {
  const detections = [];
  const candidates = [
    ['backlog', 'Backlog.md task directory'],
    ['.backlog', 'Backlog.md task directory'],
    ['Backlog.md', 'Backlog.md root file'],
    ['.superpowers', 'Superpowers task/workflow directory'],
    ['superpowers', 'Superpowers task/workflow directory'],
    ['.claude/superpowers', 'Claude Superpowers directory']
  ];

  for (const [relativePath, label] of candidates) {
    if (exists(targetPath, relativePath)) {
      detections.push({ Path: relativePath, Adapter: label });
    }
  }

  const notices = [];
  if (detections.length > 0) {
    notices.push(`existing task/workflow adapter detected (${detections.map((item) => item.Path).join(', ')}); SOS will warn before switching adapters`);
  } else {
    notices.push('no project-local task adapter detected; applied projects use the generic SOS structure unless one is explicitly adopted');
  }

  return { detections, notices };
}

function appendChangeLog(options, details) {
  if (!canApplyInstallHooks(options)) {
    return { action: 'skipped', reason: 'install not approved' };
  }

  const changeLogPath = path.join(options.target, '.sos', 'sos-change.log');
  if (!fs.existsSync(path.dirname(changeLogPath))) {
    return { action: 'skipped', reason: '.sos directory missing' };
  }

  const lines = [
    '',
    `${new Date().toISOString().slice(0, 10)} SOS ${getPackageVersion()} install`,
    `- Ensured SOS user home: ${details.sosUser.action}.`,
    `- Adapter shims changed: ${details.adapterShims.changed.length}.`,
    `- Gitignore action: ${details.gitignore.action}.`
  ];

  for (const notice of details.taskAdapters.notices) {
    lines.push(`- Task adapter: ${notice}.`);
  }

  fs.appendFileSync(changeLogPath, `${lines.join('\n')}\n`, 'utf8');
  return { action: 'appended', path: '.sos/sos-change.log' };
}

async function ensureResourcesInGitignore(options) {
  const state = checkGitignoreState(options.target);

  if (state.action !== 'would-append') {
    return state;
  }

  const gitignorePath = path.join(options.target, '.gitignore');

  if (!options.apply) {
    const approved = await getGitignoreApproval(options);
    if (!approved) {
      return { action: 'skipped', reason: 'append not approved' };
    }
  }

  let content = fs.readFileSync(gitignorePath, 'utf8');
  if (!content.endsWith('\n')) {
    content += '\n';
  }
  fs.writeFileSync(gitignorePath, content + gitignoreSosBlock, 'utf8');
  return { action: 'appended', reason: '/resources/ block appended to existing .gitignore' };
}

async function getGitignoreApproval(options) {
  if (options.json || !process.stdin.isTTY || !process.stdout.isTTY) {
    return false;
  }

  const rl = createInterface({
    input: process.stdin,
    output: process.stdout
  });

  try {
    const answer = await rl.question(`\nExisting .gitignore is missing the /resources/ entry needed for the SOS private input lane.\nAppend a labelled SOS section now (existing entries are preserved)? Choose (Y)ES or (N)O: `);
    return /^y(?:es)?$/i.test(answer.trim());
  } finally {
    rl.close();
  }
}

function scanRootContextFiles(targetPath) {
  const found = [];
  for (const name of rootContextFileCandidates) {
    const candidatePath = path.join(targetPath, name);
    if (fs.existsSync(candidatePath) && fs.statSync(candidatePath).isFile()) {
      found.push(name);
    }
  }
  return found;
}

function printPostInstallSummary(postInstall) {
  const { sosUser, adapterShims, taskAdapters, changeLog, gitignore, rootContextFiles } = postInstall;

  if (sosUser.action === 'created') {
    console.log(`\n.sos-user: created ${sosUser.path}.`);
  } else if (sosUser.action === 'would-create') {
    console.log(`\n.sos-user: would create ${sosUser.path} after approval.`);
  }

  if (adapterShims.changed.length > 0) {
    console.log(`Adapter shims: updated ${adapterShims.changed.length} managed block(s); existing content outside SOS blocks preserved.`);
  } else if (adapterShims.planned.length > 0) {
    console.log(`Adapter shims: would update ${adapterShims.planned.length} managed block(s) after approval.`);
  }

  for (const notice of taskAdapters.notices) {
    console.log(`Task adapter: ${notice}.`);
  }

  if (gitignore.action === 'appended') {
    console.log(`\n.gitignore: appended /resources/ block to existing file (existing entries preserved).`);
  } else if (gitignore.action === 'skipped') {
    console.log(`\n.gitignore: append skipped — re-run with --yes after reviewing if you want /resources/ added.`);
  }

  if (changeLog.action === 'appended') {
    console.log(`Change log: updated .sos/sos-change.log.`);
  }

  printRootContextHints(rootContextFiles, false);
}

function printRootContextHints(found, prefixedWithWould) {
  if (!found || found.length === 0) {
    return;
  }
  console.log(`\nNoticed root-level context files. SOS does not claim or move them.`);
  for (const name of found) {
    if (name === 'README.md') {
      console.log(`  - ${name}: stays at root (public surface). Wiki may reference it via /sos:ingest.`);
    } else {
      const verb = prefixedWithWould ? 'You could run' : 'Run';
      console.log(`  - ${name}: ${verb} \`/sos:ingest ${name} as <intent>\` to archive + curate-into-wiki.`);
    }
  }
}

async function getInstallApproval(plannedCreateCount, options) {
  if (options.json || !process.stdin.isTTY || !process.stdout.isTTY) {
    return false;
  }

  const rl = createInterface({
    input: process.stdin,
    output: process.stdout
  });

  try {
    const answer = await rl.question(`\nCreate ${plannedCreateCount} missing SOS baseline file(s) now? Existing files will be skipped. Choose (Y)ES or (N)O: `);
    return /^y(?:es)?$/i.test(answer.trim());
  } finally {
    rl.close();
  }
}

function auditCommand(options) {
  const result = auditTarget(options.target);
  printResult(result.summary, options.json);
  printList('Version warnings', result.versionWarnings, options.json);
  printList('Missing files', result.missingFiles, options.json);
  printList('Missing directories', result.missingDirs, options.json);
  printList('Missing frontmatter', result.missingMetadata, options.json);
  printList('Missing PM references', result.missingPmReferences, options.json);
  printList('Missing adapter delegation', result.missingAdapterDelegation, options.json);
  printList('Unreachable SOS surface paths', result.unreachableSurfacePaths, options.json);
  printList('Missing ACTORS alias columns', result.missingActorsAliasColumns, options.json);
  printList('Reserved vault actor registries', result.reservedVaultRegistryPaths, options.json);
  printList('Unregistered actor/concept candidates', result.unregisteredSemanticCandidates, options.json);
  printList('Missing archive manifest columns', result.missingArchiveManifestColumns, options.json);
  printList('Unindexed archive items', result.unindexedArchiveItems, options.json);
  printList('Loose archive candidates', result.looseArchiveCandidates, options.json);
  printList('Bridge mode issues', result.bridgeModeIssues, options.json);
  printList('Product repo SOS state', result.productRepoFindings, options.json);
  printList('Mission Control issues', result.missionControlIssues, options.json);

  if (result.summary.Status !== 'healthy') {
    process.exitCode = 1;
  }
}

function statusCommand(options) {
  const audit = auditTarget(options.target);
  const metadata = readProjectMetadata(options.target);
  const taskAdapters = detectTaskAdapters(options.target);
  const result = {
    Status: audit.summary.Status,
    TargetPath: options.target,
    SosInstalled: fs.existsSync(path.join(options.target, '.sos/sos.json')),
    LegacyClaudeSosInstalled: fs.existsSync(path.join(options.target, '.claude/sos/sos.json')),
    SosHome: getSosHome(),
    SosHomeExists: fs.existsSync(getSosHome()),
    SosUserHome: getSosUserHome(),
    SosUserHomeExists: fs.existsSync(getSosUserHome()),
    RunningCliVersion: audit.summary.RunningCliVersion,
    SosVersion: metadata?.sos_version || '',
    TemplateVersion: metadata?.template_version || '',
    SchemaVersion: metadata?.schema_version || '',
    ProjectVersionRelation: audit.summary.ProjectVersionRelation,
    VersionWarningCount: audit.summary.VersionWarningCount,
    NodeName: metadata?.node?.name || '',
    NodeKind: metadata?.node?.kind || '',
    TriageItemCount: countNodeFiles(path.join(options.target, 'vault/triage')),
    WikiNoteCount: countNodeFiles(path.join(options.target, 'vault/wiki')),
    ProjectingDocCount: countNodeFiles(path.join(options.target, 'docs/projecting')),
    OutboxItemCount: countNodeFiles(path.join(options.target, 'vault/outbox')),
    MissingFileCount: audit.summary.MissingFileCount,
    MissingDirCount: audit.summary.MissingDirCount,
    MissingPmReferenceCount: audit.summary.MissingPmReferenceCount,
    MissingAdapterDelegationCount: audit.summary.MissingAdapterDelegationCount,
    UnreachableSurfacePathCount: audit.summary.UnreachableSurfacePathCount,
    MissingActorsAliasColumnCount: audit.summary.MissingActorsAliasColumnCount,
    ReservedVaultRegistryCount: audit.summary.ReservedVaultRegistryCount,
    UnregisteredSemanticCandidateCount: audit.summary.UnregisteredSemanticCandidateCount,
    MissingArchiveManifestColumnCount: audit.summary.MissingArchiveManifestColumnCount,
    UnindexedArchiveItemCount: audit.summary.UnindexedArchiveItemCount,
    LooseArchiveCandidateCount: audit.summary.LooseArchiveCandidateCount,
    BridgeModeIssueCount: audit.summary.BridgeModeIssueCount,
    ProductRepoCount: audit.summary.ProductRepoCount,
    ProductRepoMissingSosCount: audit.summary.ProductRepoMissingSosCount,
    ProductRepoIssueCount: audit.summary.ProductRepoIssueCount,
    ProductRepoCandidateCount: audit.summary.ProductRepoCandidateCount,
    MissionControlEnabled: Boolean(metadata?.mission_control?.enabled),
    MissionControlSessionName: metadata?.mission_control?.session_name || '',
    MissionControlAcceptedSegmentCount: Array.isArray(metadata?.mission_control?.accepted_segments) ? metadata.mission_control.accepted_segments.length : 0,
    MissionControlProposedAppraisalCount: Array.isArray(metadata?.mission_control?.proposed_appraisals) ? metadata.mission_control.proposed_appraisals.length : 0,
    MissionControlUnresolvedAppraisalCount: getUnresolvedMissionControlAppraisals(metadata?.mission_control).length,
    MissionControlAllocationCount: Array.isArray(metadata?.mission_control?.allocations) ? metadata.mission_control.allocations.length : 0,
    MissionControlSourceOfTruthIssueGapCount: getMissionControlSourceOfTruthIssueGaps(metadata?.mission_control).length,
    MissionControlIssueCount: audit.summary.MissionControlIssueCount
  };
  result.TaskAdapter = metadata?.task_adapter?.active || '';
  result.TaskAdapterCandidate = metadata?.task_adapter?.preferred_candidate || '';
  result.TaskAdapterDetectionCount = taskAdapters.detections.length;

  printResult(result, options.json);
  if (result.Status !== 'healthy') {
    process.exitCode = 1;
  }
}

function skillsListCommand(options) {
  const localSkills = listSkillDirs(path.join(options.target, '.sos/skills'))
    .map((name) => ({ Name: name, Scope: 'local', Installed: true }));
  const claudeSkills = listSkillDirs(path.join(options.target, '.claude/skills'))
    .map((name) => ({ Name: name, Scope: name === 'sos' ? 'packaged-claude-shim' : 'local-claude', Installed: true }));
  const globalSkills = listSkillDirs(path.join(getSosUserHome(), 'skills'))
    .map((name) => ({
      Name: name,
      Scope: 'global-user',
      Installed: localSkills.some((item) => item.Name === name) || claudeSkills.some((item) => item.Name === name)
    }));

  const combined = [...localSkills, ...claudeSkills, ...globalSkills]
    .sort((a, b) => a.Name.localeCompare(b.Name) || a.Scope.localeCompare(b.Scope));

  const result = {
    TargetPath: options.target,
    SosHome: getSosHome(),
    SosUserHome: getSosUserHome(),
    LocalSkillCount: localSkills.length + claudeSkills.length,
    GlobalAvailableCount: globalSkills.filter((item) => !item.Installed).length,
    Skills: combined
  };

  if (options.json) {
    console.log(JSON.stringify(result, null, 2));
    return;
  }

  printResult({
    TargetPath: result.TargetPath,
    SosHome: getSosHome(),
    SosUserHome: result.SosUserHome,
    LocalSkillCount: result.LocalSkillCount,
    GlobalAvailableCount: result.GlobalAvailableCount
  }, false);

  if (combined.length > 0) {
    console.log('\nSkills:');
    for (const skill of combined) {
      const state = skill.Installed ? 'installed' : 'available-global';
      console.log(`- ${skill.Name} (${skill.Scope}, ${state})`);
    }
  }
}

function listSkillDirs(rootPath) {
  if (!fs.existsSync(rootPath)) {
    return [];
  }

  return fs.readdirSync(rootPath, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .filter((entry) => fs.existsSync(path.join(rootPath, entry.name, 'SKILL.md')))
    .map((entry) => entry.name)
    .sort();
}

function migrateAssessCommand(options) {
  const candidates = [
    ['vault/inbox', 'legacy vault inbox; consider moving durable raw material to vault/triage'],
    ['kb', 'legacy knowledge base; consider mapping durable notes to vault/wiki'],
    ['knowledge-base', 'legacy knowledge base; consider mapping durable notes to vault/wiki'],
    ['local-agent-state', 'legacy AI control folder; inspect locally only and do not publish raw contents'],
    ['.claude/kb', 'legacy Claude KB; inspect before merging into vault/wiki'],
    ['.claude/seshmem', 'session memory; summarize durable facts before archiving']
  ];

  const detected = candidates
    .filter(([relativePath]) => fs.existsSync(path.join(options.target, relativePath)))
    .map(([relativePath, note]) => ({ Path: relativePath, Note: note }));

  printResult({
    Status: detected.length === 0 ? 'clear' : 'attention',
    TargetPath: options.target,
    DetectedCount: detected.length
  }, options.json);

  if (options.json) {
    console.log(JSON.stringify({ detected }, null, 2));
  } else if (detected.length > 0) {
    console.log('\nDetected migration candidates:');
    for (const item of detected) {
      console.log(`- ${item.Path}: ${item.Note}`);
    }
  }
}

function auditTarget(targetPath) {
  const target = path.resolve(targetPath);
  const nodeKind = readProjectMetadata(target)?.node?.kind || 'project';
  const targetRequiredFiles = nodeKind === 'solution'
    ? requiredFiles
    : [...requiredFiles, ...appliedProjectRequiredFiles];
  const targetRequiredDirs = nodeKind === 'solution'
    ? requiredDirs
    : [...requiredDirs, ...appliedProjectRequiredDirs];
  const missingFiles = targetRequiredFiles.filter((relativePath) => !exists(target, relativePath));
  const missingDirs = targetRequiredDirs.filter((relativePath) => !exists(target, relativePath));
  const versionInfo = getVersionInfo(target);
  const versionWarnings = getVersionWarnings(versionInfo);

  const pmContent = readText(getCanonicalPmPath(target));
  const missingPmReferences = pmRequiredReferences.filter((relativePath) => !contentReferences(pmContent, relativePath));

  const missingAdapterDelegation = [];
  const unreachableSurfacePaths = [];

  for (const [adapterPath, references] of Object.entries(adapterRequiredReferences)) {
    const content = readText(path.join(target, adapterPath));

    for (const reference of references) {
      if (!contentReferences(content, reference)) {
        missingAdapterDelegation.push(`${adapterPath} -> ${reference}`);
      }
    }

    if (!contentReferences(content, '.sos/context/PM.md')) {
      unreachableSurfacePaths.push(`${adapterPath} -> .sos/context/PM.md`);
    } else {
      for (const missingReference of missingPmReferences) {
        unreachableSurfacePaths.push(`${adapterPath} -> .sos/context/PM.md -> ${missingReference}`);
      }
    }
  }

  const metadataFiles = getMetadataFiles(target);
  const missingMetadata = metadataFiles
    .filter((filePath) => !hasFrontmatter(filePath))
    .map((filePath) => toPosix(path.relative(target, filePath)))
    .sort();

  const uniqueUnreachable = [...new Set(unreachableSurfacePaths)].sort();
  const missingActorsAliasColumns = getMissingActorsAliasColumns(target);
  const reservedVaultRegistryPaths = getReservedVaultRegistryPaths(target);
  const unregisteredSemanticCandidates = getUnregisteredSemanticCandidates(target);
  const missingArchiveManifestColumns = getMissingArchiveManifestColumns(target);
  const unindexedArchiveItems = getUnindexedArchiveItems(target);
  const looseArchiveCandidates = getLooseArchiveCandidates(target);
  const metadata = readProjectMetadata(target);
  const bridgeModeIssues = getBridgeModeIssues(target, metadata);
  const productRepoReport = getProductRepoReport(target, metadata);
  const missionControlIssues = getMissionControlIssues(target, metadata);
  const status = (
    missingFiles.length === 0 &&
    missingDirs.length === 0 &&
    missingMetadata.length === 0 &&
    missingPmReferences.length === 0 &&
    missingAdapterDelegation.length === 0 &&
    uniqueUnreachable.length === 0 &&
    missingActorsAliasColumns.length === 0 &&
    reservedVaultRegistryPaths.length === 0 &&
    missingArchiveManifestColumns.length === 0 &&
    unindexedArchiveItems.length === 0 &&
    bridgeModeIssues.length === 0 &&
    productRepoReport.issues.length === 0 &&
    missionControlIssues.length === 0 &&
    versionWarnings.length === 0
  ) ? 'healthy' : 'attention';

  return {
    summary: {
      Status: status,
      TargetPath: target,
      RunningCliVersion: versionInfo.RunningCliVersion,
      ProjectSosVersion: versionInfo.ProjectSosVersion,
      ProjectTemplateVersion: versionInfo.ProjectTemplateVersion,
      LegacyClaudeSosInstalled: versionInfo.LegacyClaudeSosInstalled,
      ProjectVersionRelation: versionInfo.ProjectVersionRelation,
      VersionWarningCount: versionWarnings.length,
      MissingFileCount: missingFiles.length,
      MissingDirCount: missingDirs.length,
      MetadataFileCount: metadataFiles.length,
      MissingMetadataCount: missingMetadata.length,
      MissingPmReferenceCount: missingPmReferences.length,
      MissingAdapterDelegationCount: missingAdapterDelegation.length,
      UnreachableSurfacePathCount: uniqueUnreachable.length,
      MissingActorsAliasColumnCount: missingActorsAliasColumns.length,
      ReservedVaultRegistryCount: reservedVaultRegistryPaths.length,
      UnregisteredSemanticCandidateCount: unregisteredSemanticCandidates.length,
      MissingArchiveManifestColumnCount: missingArchiveManifestColumns.length,
      UnindexedArchiveItemCount: unindexedArchiveItems.length,
      LooseArchiveCandidateCount: looseArchiveCandidates.length,
      BridgeModeIssueCount: bridgeModeIssues.length,
      ProductRepoCount: productRepoReport.registered.length,
      ProductRepoMissingSosCount: productRepoReport.missingSosCount,
      ProductRepoIssueCount: productRepoReport.issues.length,
      ProductRepoCandidateCount: productRepoReport.candidates.length,
      MissionControlEnabled: Boolean(metadata?.mission_control?.enabled),
      MissionControlAcceptedSegmentCount: Array.isArray(metadata?.mission_control?.accepted_segments) ? metadata.mission_control.accepted_segments.length : 0,
      MissionControlProposedAppraisalCount: Array.isArray(metadata?.mission_control?.proposed_appraisals) ? metadata.mission_control.proposed_appraisals.length : 0,
      MissionControlUnresolvedAppraisalCount: getUnresolvedMissionControlAppraisals(metadata?.mission_control).length,
      MissionControlAllocationCount: Array.isArray(metadata?.mission_control?.allocations) ? metadata.mission_control.allocations.length : 0,
      MissionControlSourceOfTruthIssueGapCount: getMissionControlSourceOfTruthIssueGaps(metadata?.mission_control).length,
      MissionControlIssueCount: missionControlIssues.length
    },
    missingFiles,
    missingDirs,
    missingMetadata,
    missingPmReferences,
    missingAdapterDelegation,
    unreachableSurfacePaths: uniqueUnreachable,
    versionWarnings,
    missingActorsAliasColumns,
    reservedVaultRegistryPaths,
    unregisteredSemanticCandidates,
    missingArchiveManifestColumns,
    unindexedArchiveItems,
    looseArchiveCandidates,
    bridgeModeIssues,
    productRepoFindings: productRepoReport.findings,
    missionControlIssues
  };
}

function getVersionInfo(target) {
  const runningVersion = getPackageVersion();
  const metadataPath = getProjectMetadataPath(target);
  const metadata = readJson(metadataPath);
  const installed = Boolean(metadataPath && fs.existsSync(metadataPath));
  const legacyPath = path.join(target, '.claude/sos/sos.json');
  const legacyInstalled = fs.existsSync(legacyPath);
  const projectVersion = metadata?.sos_version || '';
  const templateVersion = metadata?.template_version || '';
  const comparison = projectVersion ? compareVersions(projectVersion, runningVersion) : null;

  let relation = 'not-installed';
  if (installed && !metadata) {
    relation = 'metadata-unreadable';
  } else if (projectVersion && comparison === null) {
    relation = 'unknown';
  } else if (comparison === 0) {
    relation = 'same';
  } else if (comparison > 0) {
    relation = 'project-newer-than-cli';
  } else if (comparison < 0) {
    relation = 'project-older-than-cli';
  } else if (installed) {
    relation = 'project-version-missing';
  }

  return {
    SosInstalled: installed,
    LegacyClaudeSosInstalled: legacyInstalled,
    RunningCliVersion: runningVersion,
    ProjectSosVersion: projectVersion,
    ProjectTemplateVersion: templateVersion,
    ProjectVersionRelation: relation
  };
}

function getProjectMetadataPath(target) {
  const currentPath = path.join(target, '.sos/sos.json');
  if (fs.existsSync(currentPath)) {
    return currentPath;
  }

  const legacyPath = path.join(target, '.claude/sos/sos.json');
  if (fs.existsSync(legacyPath)) {
    return legacyPath;
  }

  return currentPath;
}

function readProjectMetadata(target) {
  return readJson(getProjectMetadataPath(target));
}

function getCanonicalPmPath(target) {
  const currentPath = path.join(target, '.sos/context/PM.md');
  if (fs.existsSync(currentPath)) {
    return currentPath;
  }
  return path.join(target, '.claude/PM.md');
}

function getVersionWarnings(versionInfo) {
  if (versionInfo.ProjectVersionRelation === 'project-newer-than-cli') {
    return [`project SOS ${versionInfo.ProjectSosVersion} is newer than running sos CLI ${versionInfo.RunningCliVersion}; write commands must not run`];
  }

  if (versionInfo.ProjectVersionRelation === 'metadata-unreadable') {
    return ['project has .claude/sos/sos.json but it could not be read; write commands must not run'];
  }

  if (versionInfo.ProjectVersionRelation === 'unknown') {
    return [`project SOS version ${versionInfo.ProjectSosVersion} could not be compared with running sos CLI ${versionInfo.RunningCliVersion}`];
  }

  if (versionInfo.ProjectVersionRelation === 'project-version-missing') {
    return ['project has SOS metadata but no sos_version; run migration/status before write commands'];
  }

  return [];
}

function compareVersions(left, right) {
  const leftParts = parseVersion(left);
  const rightParts = parseVersion(right);
  if (!leftParts || !rightParts) {
    return null;
  }

  const length = Math.max(leftParts.length, rightParts.length);
  for (let index = 0; index < length; index += 1) {
    const leftPart = leftParts[index] || 0;
    const rightPart = rightParts[index] || 0;
    if (leftPart > rightPart) {
      return 1;
    }
    if (leftPart < rightPart) {
      return -1;
    }
  }

  return 0;
}

function parseVersion(value) {
  if (!value || !/^\d+(?:\.\d+){0,2}(?:[-+].*)?$/.test(value)) {
    return null;
  }

  return value
    .split(/[+-]/, 1)[0]
    .split('.')
    .map((part) => Number.parseInt(part, 10));
}

function getMissingActorsAliasColumns(target) {
  const actorsPath = getCanonicalContextPath(target, 'ACTORS.md');
  const content = readText(actorsPath);
  if (!content.trim()) {
    return [];
  }

  const findings = [];
  const lines = content.split(/\r?\n/);
  for (const line of lines) {
    if (!line.trim().startsWith('|')) {
      continue;
    }

    const cells = parseTableCells(line);
    if (cells.length < 2) {
      continue;
    }

    const first = cells[0].toLowerCase();
    const hasActorHeader = first === 'name' || first === 'role';
    const hasAliases = cells.some((cell) => cell.toLowerCase() === 'aliases');
    const isSeparator = cells.every((cell) => /^:?-{3,}:?$/.test(cell));
    if (hasActorHeader && !hasAliases && !isSeparator) {
      findings.push(`.claude/ACTORS.md table "${cells.join(' | ')}" lacks Aliases column`);
    }
  }

  return findings.sort();
}

function getReservedVaultRegistryPaths(target) {
  const vaultPath = path.join(target, 'vault');
  if (!fs.existsSync(vaultPath)) {
    return [];
  }

  return listFiles(vaultPath)
    .filter((filePath) => filePath.toLowerCase().endsWith('.md'))
    .map((filePath) => toPosix(path.relative(target, filePath)))
    .filter((relativePath) => {
      const name = path.basename(relativePath, path.extname(relativePath)).toLowerCase();
      return reservedVaultRegistryNames.has(name);
    })
    .sort();
}

function getUnregisteredSemanticCandidates(target) {
  const registeredTerms = getRegisteredActorTerms(target);
  const files = getSemanticScanFiles(target);
  const counts = new Map();

  for (const filePath of files) {
    const content = stripFrontmatter(readText(filePath));
    const matches = content.matchAll(/\b(?:[A-Z][A-Za-z0-9&'.-]{2,}|[A-Z]{2,})(?:[ \t]+(?:[A-Z][A-Za-z0-9&'.-]{2,}|[A-Z]{2,})){0,3}\b/g);
    for (const match of matches) {
      const term = normalizeSemanticCandidate(match[0]);
      if (!term) {
        continue;
      }

      const key = term.toLowerCase();
      if (semanticCandidateStoplist.has(key) || registeredTerms.has(key)) {
        continue;
      }

      const current = counts.get(key) || { term, count: 0 };
      current.count += 1;
      counts.set(key, current);
    }
  }

  return [...counts.values()]
    .filter((item) => item.count >= 2)
    .sort((a, b) => b.count - a.count || a.term.localeCompare(b.term))
    .slice(0, 25)
    .map((item) => `${item.term} (${item.count})`);
}

function getMissingArchiveManifestColumns(target) {
  const manifestPath = path.join(target, 'vault/archive/_manifest.md');
  if (!fs.existsSync(manifestPath)) {
    return [];
  }

  const content = readText(manifestPath);
  const header = getFirstTableHeader(content);
  if (header.length === 0) {
    return archiveManifestColumns.map((column) => `vault/archive/_manifest.md -> ${column}`);
  }

  const normalizedHeader = new Set(header.map((cell) => cell.toLowerCase()));
  return archiveManifestColumns
    .filter((column) => !normalizedHeader.has(column.toLowerCase()))
    .map((column) => `vault/archive/_manifest.md -> ${column}`)
    .sort();
}

function getUnindexedArchiveItems(target) {
  const archivePath = path.join(target, 'vault/archive');
  const manifestPath = path.join(target, 'vault/archive/_manifest.md');
  if (!fs.existsSync(archivePath) || !fs.existsSync(manifestPath)) {
    return [];
  }

  const manifestContent = readText(manifestPath);
  const controlNames = new Set(['README.md', '_manifest.md']);

  return fs.readdirSync(archivePath, { withFileTypes: true })
    .filter((entry) => (entry.isFile() || entry.isDirectory()) && !controlNames.has(entry.name))
    .map((entry) => {
      const itemPath = path.join(archivePath, entry.name);
      const relativePath = toPosix(path.relative(target, itemPath));
      return entry.isDirectory() ? `${relativePath}/` : relativePath;
    })
    .filter((relativePath) => !isArchiveManifestReferenced(manifestContent, relativePath))
    .sort();
}

function getLooseArchiveCandidates(target) {
  if (!fs.existsSync(target)) {
    return [];
  }

  const findings = [];

  function walk(currentPath) {
    const relativePath = toPosix(path.relative(target, currentPath));
    if (relativePath && shouldSkipArchiveCandidatePath(relativePath)) {
      return;
    }

    for (const entry of fs.readdirSync(currentPath, { withFileTypes: true })) {
      const fullPath = path.join(currentPath, entry.name);
      const entryRelativePath = toPosix(path.relative(target, fullPath));
      if (shouldSkipArchiveCandidatePath(entryRelativePath)) {
        continue;
      }

      if (entry.isDirectory()) {
        if (isLooseArchiveCandidateName(entry.name)) {
          findings.push(`${entryRelativePath}/`);
          continue;
        }
        walk(fullPath);
      } else if (entry.isFile() && isLooseArchiveCandidateName(entry.name)) {
        findings.push(entryRelativePath);
      }

      if (findings.length >= 25) {
        return;
      }
    }
  }

  walk(target);
  return [...new Set(findings)].sort().slice(0, 25);
}

function getBridgeModeIssues(target, metadata) {
  const findings = [];
  const relationships = metadata?.repo_relationships;
  if (!relationships) {
    return findings;
  }

  const role = relationships.role || '';
  const validRoles = new Set(['', 'solution-control', 'product', 'bridge']);
  if (!validRoles.has(role)) {
    findings.push(`repo_relationships.role has invalid value "${role}"`);
  }

  findings.push(...getSecretLikeMetadataPaths(relationships).map((item) => `repo_relationships contains possible secret/token at ${item}`));

  const products = Array.isArray(relationships.products) ? relationships.products : [];
  if (relationships.products !== undefined && !Array.isArray(relationships.products)) {
    findings.push('repo_relationships.products must be an array');
  }

  const productIds = new Set();
  for (const [index, product] of products.entries()) {
    const prefix = `repo_relationships.products[${index}]`;
    if (!product?.id) {
      findings.push(`${prefix}.id is required`);
    } else {
      productIds.add(product.id);
    }
    if (!product?.name) {
      findings.push(`${prefix}.name is required`);
    }
    if (!product?.remote && !product?.local_path) {
      findings.push(`${prefix} must include remote or local_path`);
    }
    if (!product?.issue_tracker_repo) {
      findings.push(`${prefix}.issue_tracker_repo is required`);
    }
  }

  const bridges = Array.isArray(relationships.bridges) ? relationships.bridges : [];
  if (relationships.bridges !== undefined && !Array.isArray(relationships.bridges)) {
    findings.push('repo_relationships.bridges must be an array');
  }

  for (const [index, bridge] of bridges.entries()) {
    const prefix = `repo_relationships.bridges[${index}]`;
    if (!bridge?.id) findings.push(`${prefix}.id is required`);
    if (!bridge?.product_id) {
      findings.push(`${prefix}.product_id is required`);
    } else if (productIds.size > 0 && !productIds.has(bridge.product_id)) {
      findings.push(`${prefix}.product_id "${bridge.product_id}" is not registered in products[]`);
    }
    if (!bridge?.segment) findings.push(`${prefix}.segment is required`);
    if (!Array.isArray(bridge?.workstreams) || bridge.workstreams.length === 0) findings.push(`${prefix}.workstreams must include at least one workstream`);
    if (!bridge?.product_issue?.repo) findings.push(`${prefix}.product_issue.repo is required`);
    if (!bridge?.product_issue?.number && !bridge?.product_issue?.url) findings.push(`${prefix}.product_issue.number or .url is required`);
    if (!bridge?.product_issue?.visibility) findings.push(`${prefix}.product_issue.visibility is required`);
    if (!bridge?.implementation?.repo_role) findings.push(`${prefix}.implementation.repo_role is required`);
    if (!bridge?.implementation?.branch) findings.push(`${prefix}.implementation.branch is required`);
    if (!bridge?.implementation?.product_subdir) findings.push(`${prefix}.implementation.product_subdir is required`);
    if (!bridge?.promotion?.target_repo) findings.push(`${prefix}.promotion.target_repo is required`);
    if (!bridge?.promotion?.target_branch && !bridge?.promotion?.target_pr) findings.push(`${prefix}.promotion.target_branch or .target_pr is required`);
    if (!bridge?.promotion?.status) findings.push(`${prefix}.promotion.status is required`);
    const exclusions = Array.isArray(bridge?.private_context_exclusions) ? bridge.private_context_exclusions : [];
    if (exclusions.length === 0) findings.push(`${prefix}.private_context_exclusions is required`);
    if (!exclusions.some((item) => /agent|local|private/i.test(item))) findings.push(`${prefix}.private_context_exclusions must include local agent-state/private-context paths`);
    if (bridge?.scrub_gate?.required !== true) findings.push(`${prefix}.scrub_gate.required must be true`);
    if (!bridge?.scrub_gate?.status) findings.push(`${prefix}.scrub_gate.status is required`);
  }

  if ((role === 'product' || role === 'bridge') && fs.existsSync(path.join(target, 'local-agent-state')) && !isGitignored(target, 'local-agent-state')) {
    findings.push('product/bridge repo has local agent-state but it is not ignored or excluded');
  }

  return findings.sort();
}

function getProductRepoReport(target, metadata) {
  const registered = [];
  const candidates = getNestedProductCandidates(target);
  const findings = [];
  const issues = [];

  if (!isSolutionLike(metadata)) {
    return {
      registered,
      candidates: [],
      findings,
      issues,
      missingSosCount: 0
    };
  }

  const products = Array.isArray(metadata?.repo_relationships?.products)
    ? metadata.repo_relationships.products
    : [];

  for (const product of products) {
    const localPath = typeof product?.local_path === 'string' ? product.local_path.trim() : '';
    const absolutePath = localPath ? path.resolve(target, localPath) : '';
    const existsOnDisk = Boolean(absolutePath && fs.existsSync(absolutePath));
    const versionInfo = existsOnDisk ? getVersionInfo(absolutePath) : null;
    const currentCoreInstalled = Boolean(existsOnDisk && fs.existsSync(path.join(absolutePath, '.sos/sos.json')));
    const legacyClaudeSosInstalled = Boolean(existsOnDisk && fs.existsSync(path.join(absolutePath, '.claude/sos/sos.json')));
    const label = product?.id || product?.name || localPath || product?.remote || '<unnamed product>';

    const record = {
      id: product?.id || '',
      name: product?.name || '',
      label,
      localPath,
      absolutePath,
      exists: existsOnDisk,
      sosInstalled: currentCoreInstalled,
      currentCoreInstalled,
      legacyClaudeSosInstalled,
      version: versionInfo?.ProjectSosVersion || '',
      relation: versionInfo?.ProjectVersionRelation || ''
    };
    registered.push(record);

    if (!localPath) {
      findings.push(`${label}: remote-only product; no local_path to audit or update`);
      continue;
    }

    if (!existsOnDisk) {
      const message = `${label}: local_path not found (${localPath})`;
      findings.push(message);
      issues.push(message);
      continue;
    }

    if (!record.currentCoreInstalled) {
      const state = legacyClaudeSosInstalled ? 'legacy Claude SOS surface exists, current .sos core is missing' : 'SOS missing';
      const message = `${label}: ${state} at ${localPath}`;
      findings.push(message);
      issues.push(message);
      continue;
    }

    findings.push(`${label}: SOS ${record.version || 'unknown'} installed at ${localPath}`);
  }

  const registeredPaths = new Set(registered.map((product) => product.localPath).filter(Boolean).map((value) => toPosix(value).replace(/\/$/, '')));
  for (const candidate of candidates) {
    const normalized = toPosix(candidate.local_path).replace(/\/$/, '');
    if (!registeredPaths.has(normalized)) {
      findings.push(`${candidate.local_path}: nested git repo candidate not registered in repo_relationships.products[]`);
    }
  }

  return {
    registered,
    candidates,
    findings,
    issues,
    missingSosCount: registered.filter((product) => product.exists && !product.currentCoreInstalled).length
  };
}

function isSolutionLike(metadata) {
  return metadata?.node?.kind === 'solution' || metadata?.repo_relationships?.role === 'solution-control';
}

function getNestedProductCandidates(target) {
  if (!fs.existsSync(target)) {
    return [];
  }

  const excluded = new Set(['.git', '.sos', '.claude', 'node_modules', 'templates', 'specs', 'docs', 'vault']);
  return fs.readdirSync(target, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !excluded.has(entry.name))
    .map((entry) => {
      const localPath = entry.name;
      const absolutePath = path.join(target, localPath);
      return { local_path: localPath, absolute_path: absolutePath };
    })
    .filter((candidate) => fs.existsSync(path.join(candidate.absolute_path, '.git')))
    .sort((a, b) => a.local_path.localeCompare(b.local_path));
}

function getMissionControlIssues(target, metadata) {
  const findings = [];
  const mission = metadata?.mission_control;
  if (!mission) {
    return findings;
  }

  findings.push(...getSecretLikeMetadataPaths(mission).map((item) => `mission_control contains possible secret/token at ${item}`));

  if (mission.enabled !== undefined && typeof mission.enabled !== 'boolean') {
    findings.push('mission_control.enabled must be true or false');
  }

  const arrayFields = ['product_repos', 'accepted_segments', 'proposed_appraisals', 'allocations', 'shared_terms'];
  for (const field of arrayFields) {
    if (mission[field] !== undefined && !Array.isArray(mission[field])) {
      findings.push(`mission_control.${field} must be an array`);
    }
  }

  const enabled = mission.enabled === true;
  if (enabled) {
    if (!mission.session_name) {
      findings.push('mission_control.session_name is required when enabled');
    }
    if (!mission.controller?.agent && !mission.controller?.thread) {
      findings.push('mission_control.controller.agent or .thread is required when enabled');
    }
    if (!mission.handoff?.status) {
      findings.push('mission_control.handoff.status is required when enabled');
    }
    if (!mission.handoff?.updated_at) {
      findings.push('mission_control.handoff.updated_at is required when enabled');
    }

    const relationships = metadata?.repo_relationships;
    const bridgeOrProductCount = countArray(relationships?.products) + countArray(relationships?.bridges);
    if (bridgeOrProductCount > 0 && countArray(mission.product_repos) === 0) {
      findings.push('mission_control.product_repos must record active product repos when repo_relationships has products or bridges');
    }
  }

  for (const [index, productRepo] of asArray(mission.product_repos).entries()) {
    const prefix = `mission_control.product_repos[${index}]`;
    if (!productRepo?.id) findings.push(`${prefix}.id is required`);
    if (!productRepo?.repo) findings.push(`${prefix}.repo is required`);
    if (!productRepo?.visibility) findings.push(`${prefix}.visibility is required`);
  }

  for (const [index, segment] of asArray(mission.accepted_segments).entries()) {
    const prefix = `mission_control.accepted_segments[${index}]`;
    if (!segment?.id) findings.push(`${prefix}.id is required`);
    if (!segment?.name) findings.push(`${prefix}.name is required`);
    if (!segment?.status) findings.push(`${prefix}.status is required`);
    const routingUnit = segment?.routing_unit || segment?.workstream;
    if (!routingUnit?.number && segment?.routing_unit_not_applicable !== true) findings.push(`${prefix}.routing_unit.number is required when applicable`);
    if (!routingUnit?.name && segment?.routing_unit_not_applicable !== true) findings.push(`${prefix}.routing_unit.name is required when applicable`);
    if (!segment?.owner) findings.push(`${prefix}.owner is required`);
    if (segment?.dependencies !== undefined && !Array.isArray(segment.dependencies)) findings.push(`${prefix}.dependencies must be an array`);
    if (segment?.non_ownership !== undefined && !Array.isArray(segment.non_ownership)) findings.push(`${prefix}.non_ownership must be an array`);
    if (!segment?.product_issue && segment?.source_of_truth_issue_not_applicable !== true) findings.push(`${prefix}.product_issue is required or set source_of_truth_issue_not_applicable`);
    if (segment?.product_issue && !segment.product_issue.repo) findings.push(`${prefix}.product_issue.repo is required when product_issue is present`);
    if (segment?.product_issue && !segment.product_issue.number && !segment.product_issue.url) findings.push(`${prefix}.product_issue.number or .url is required when product_issue is present`);
  }

  for (const [index, appraisal] of asArray(mission.proposed_appraisals).entries()) {
    const prefix = `mission_control.proposed_appraisals[${index}]`;
    if (!appraisal?.id) findings.push(`${prefix}.id is required`);
    if (!appraisal?.agent) findings.push(`${prefix}.agent is required`);
    if (!appraisal?.segment) findings.push(`${prefix}.segment is required`);
    if (!appraisal?.status) findings.push(`${prefix}.status is required`);
  }

  const validRepoRoles = new Set(['solution-control', 'product', 'bridge']);
  for (const [index, allocation] of asArray(mission.allocations).entries()) {
    const prefix = `mission_control.allocations[${index}]`;
    if (!allocation?.segment_id) findings.push(`${prefix}.segment_id is required`);
    if (!allocation?.repo_role) {
      findings.push(`${prefix}.repo_role is required`);
    } else if (!validRepoRoles.has(allocation.repo_role)) {
      findings.push(`${prefix}.repo_role has invalid value "${allocation.repo_role}"`);
    }
    if (!allocation?.branch && !allocation?.worktree) findings.push(`${prefix}.branch or .worktree is required`);
    if (allocation?.product_issue && !allocation.product_issue.repo) findings.push(`${prefix}.product_issue.repo is required when product_issue is present`);
    if (allocation?.product_issue && !allocation.product_issue.number && !allocation.product_issue.url) findings.push(`${prefix}.product_issue.number or .url is required when product_issue is present`);
    if (!allocation?.promotion?.status) findings.push(`${prefix}.promotion.status is required`);
    if (!allocation?.verification_status) findings.push(`${prefix}.verification_status is required`);
    if (!allocation?.allowed_actions || typeof allocation.allowed_actions !== 'object') findings.push(`${prefix}.allowed_actions is required`);

    const exclusions = Array.isArray(allocation?.private_context_exclusions) ? allocation.private_context_exclusions : [];
    if (exclusions.length === 0) findings.push(`${prefix}.private_context_exclusions is required`);
    if ((allocation?.repo_role === 'product' || allocation?.repo_role === 'bridge') && !exclusions.some((item) => /agent|local|private/i.test(item))) {
      findings.push(`${prefix}.private_context_exclusions must include local agent-state/private-context paths for product or bridge work`);
    }
  }

  return findings.sort();
}

function getUnresolvedMissionControlAppraisals(mission) {
  const completed = new Set(['accepted', 'rejected', 'merged', 'split', 'parked']);
  return asArray(mission?.proposed_appraisals).filter((appraisal) => !completed.has(String(appraisal?.status || '').toLowerCase()));
}

function getMissionControlSourceOfTruthIssueGaps(mission) {
  return asArray(mission?.accepted_segments).filter((segment) => !segment?.product_issue && segment?.source_of_truth_issue_not_applicable !== true);
}

function asArray(value) {
  return Array.isArray(value) ? value : [];
}

function countArray(value) {
  return Array.isArray(value) ? value.length : 0;
}

function getSecretLikeMetadataPaths(value, currentPath = '') {
  const findings = [];
  if (value === null || value === undefined) return findings;

  if (typeof value === 'string') {
    if (/(ghp_|github_pat_|glpat-|xox[baprs]-|AKIA[0-9A-Z]{16}|AIza[0-9A-Za-z_-]{35})/.test(value) || /https?:\/\/[^/\s]+:[^@\s]+@/.test(value)) {
      findings.push(currentPath || '<root>');
    }
    return findings;
  }

  if (Array.isArray(value)) {
    for (const [index, item] of value.entries()) {
      findings.push(...getSecretLikeMetadataPaths(item, `${currentPath}[${index}]`));
    }
    return findings;
  }

  if (typeof value === 'object') {
    for (const [key, item] of Object.entries(value)) {
      findings.push(...getSecretLikeMetadataPaths(item, currentPath ? `${currentPath}.${key}` : key));
    }
  }

  return findings;
}

function isGitignored(target, relativePath) {
  const gitignorePath = path.join(target, '.gitignore');
  if (!fs.existsSync(gitignorePath)) return false;
  const content = readText(gitignorePath);
  const escaped = relativePath.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`^\\s*/?${escaped}/?\\s*$`, 'm').test(content);
}

function getFirstTableHeader(content) {
  for (const line of content.split(/\r?\n/)) {
    if (!line.trim().startsWith('|')) {
      continue;
    }

    const cells = parseTableCells(line);
    const isSeparator = cells.length > 0 && cells.every((cell) => /^:?-{3,}:?$/.test(cell));
    if (!isSeparator) {
      return cells;
    }
  }

  return [];
}

function isArchiveManifestReferenced(content, relativePath) {
  const normalizedPath = relativePath.replace(/\/$/, '');
  const name = path.basename(normalizedPath);
  return (
    contentReferences(content, normalizedPath) ||
    contentReferences(content, `${normalizedPath}/`) ||
    contentReferences(content, name)
  );
}

function shouldSkipArchiveCandidatePath(relativePath) {
  if (!relativePath) {
    return false;
  }

  const parts = relativePath.split('/');
  return archiveCandidateExcludedRoots.has(parts[0]);
}

function isLooseArchiveCandidateName(name) {
  const lower = name.toLowerCase();
  if (lower === 'readme.md' || lower === '_manifest.md') {
    return false;
  }

  return archiveCandidateNamePattern.test(lower);
}

function getRegisteredActorTerms(target) {
  const actorsPath = getCanonicalContextPath(target, 'ACTORS.md');
  const content = readText(actorsPath);
  const terms = new Set();

  for (const line of content.split(/\r?\n/)) {
    if (!line.trim().startsWith('|')) {
      continue;
    }

    const cells = parseTableCells(line);
    if (cells.length < 2) {
      continue;
    }

    const first = cells[0].toLowerCase();
    if (first === 'name' || first === 'role' || first.startsWith('-') || first === '') {
      continue;
    }

    for (const cell of cells.slice(0, 2)) {
      for (const term of splitAliasCell(cell)) {
        terms.add(term.toLowerCase());
      }
    }
  }

  return terms;
}

function getCanonicalContextPath(target, fileName) {
  const currentPath = path.join(target, '.sos/context', fileName);
  if (fs.existsSync(currentPath)) {
    return currentPath;
  }
  return path.join(target, '.claude', fileName);
}

function getSemanticScanFiles(target) {
  const files = [];
  for (const relativeDir of ['vault/wiki', '.sos/context', '.claude']) {
    const dirPath = path.join(target, relativeDir);
    if (!fs.existsSync(dirPath)) {
      continue;
    }

    files.push(...listFiles(dirPath).filter((filePath) => {
      const relativePath = toPosix(path.relative(target, filePath));
      return (
        filePath.endsWith('.md') &&
        !relativePath.startsWith('.sos/system/') &&
        !relativePath.startsWith('.sos/frameworks/') &&
        !relativePath.startsWith('.claude/sos/') &&
        !relativePath.startsWith('.claude/commands/') &&
        relativePath !== '.claude/ACTORS.md'
      );
    }));
  }

  return files;
}

function parseTableCells(line) {
  return line
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((cell) => cell.trim());
}

function splitAliasCell(cell) {
  return cell
    .split(/[,;]|\s+\|\s+/)
    .map((term) => normalizeSemanticCandidate(term))
    .filter(Boolean);
}

function normalizeSemanticCandidate(term) {
  const normalized = term
    .replace(/[`*_#[\]()]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/[.,:;!?]+$/, '');

  if (!normalized || normalized.includes('.')) {
    return '';
  }

  const words = normalized.split(' ');
  const isAcronym = /^[A-Z0-9&-]{3,}$/.test(normalized);
  if (words.length < 2 && !isAcronym) {
    return '';
  }

  return normalized;
}

function stripFrontmatter(content) {
  return content
    .replace(/^\uFEFF?---[\s\S]*?---/, '')
    .replace(/```[\s\S]*?```/g, '')
    .replace(/`[^`]*`/g, '');
}

function getMetadataFiles(target) {
  const files = [];
  const direct = [
    'AGENTS.md',
    'CLAUDE.md',
    '.sos/README.md',
    '.sos/context/PM.md',
    '.sos/context/STONE.md',
    '.sos/context/ACTORS.md',
    '.sos/context/TOOLS.md',
    '.sos/context/WORKFLOW.md',
    '.sos/templates/adr.md',
    '.sos/frameworks/agentic-sdlc/README.md',
    '.claude/PM.md',
    '.claude/STONE.md',
    '.claude/ACTORS.md',
    '.claude/TOOLS.md',
    '.claude/WORKFLOW.md',
    '.claude/skills/sos/SKILL.md',
    'docs/projecting/README.md',
    'docs/projecting/plan.md',
    'docs/projecting/phases.md',
    'docs/projecting/workstreams.md',
    'docs/projecting/status.md',
    'docs/projecting/risks.md',
    'specs/README.md'
  ];

  for (const relativePath of direct) {
    const filePath = path.join(target, relativePath);
    if (fs.existsSync(filePath)) {
      files.push(filePath);
    }
  }

  for (const relativeDir of ['docs/design', 'docs/projecting', 'vault/wiki', 'templates/core', '.sos', '.claude/sos', '.claude/commands/sos']) {
    const dirPath = path.join(target, relativeDir);
    if (fs.existsSync(dirPath)) {
      files.push(...listFiles(dirPath).filter((filePath) => filePath.endsWith('.md')));
    }
  }

  return [...new Set(files)].sort();
}

function listFiles(root) {
  if (!fs.existsSync(root)) {
    return [];
  }

  const entries = fs.readdirSync(root, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const fullPath = path.join(root, entry.name);
    if (entry.isDirectory()) {
      files.push(...listFiles(fullPath));
    } else if (entry.isFile()) {
      files.push(fullPath);
    }
  }

  return files;
}

function exists(root, relativePath) {
  return fs.existsSync(path.join(root, relativePath));
}

function readText(filePath) {
  if (!fs.existsSync(filePath)) {
    return '';
  }
  return fs.readFileSync(filePath, 'utf8');
}

function readJson(filePath) {
  if (!fs.existsSync(filePath)) {
    return null;
  }
  try {
    return JSON.parse(readText(filePath).replace(/^\uFEFF/, ''));
  } catch {
    return null;
  }
}

function contentReferences(content, relativePath) {
  if (!content.trim()) {
    return false;
  }

  const variants = new Set([
    relativePath,
    relativePath.replaceAll('/', '\\'),
    relativePath.replaceAll('\\', '/')
  ]);

  const lower = content.toLowerCase();
  for (const variant of variants) {
    if (lower.includes(variant.toLowerCase())) {
      return true;
    }
  }
  return false;
}

function hasFrontmatter(filePath) {
  const content = readText(filePath).replace(/^\uFEFF/, '');
  return content.split(/\r?\n/, 1)[0] === '---';
}

function countNodeFiles(dirPath) {
  if (!fs.existsSync(dirPath)) {
    return 0;
  }

  return fs.readdirSync(dirPath, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name !== 'README.md' && entry.name !== '_manifest.md')
    .length;
}

function printResult(result, json) {
  if (json) {
    console.log(JSON.stringify(result, null, 2));
    return;
  }

  for (const [key, value] of Object.entries(result)) {
    console.log(`${key}: ${value}`);
  }
}

function printList(title, items, json) {
  if (json || items.length === 0) {
    return;
  }

  console.log(`\n${title}:`);
  for (const item of [...items].sort()) {
    console.log(`- ${item}`);
  }
}

function getPackageVersion() {
  const packageJson = readJson(path.join(repoRoot, 'package.json'));
  return packageJson?.version || '0.0.0';
}

function toPosix(value) {
  return value.split(path.sep).join('/');
}
