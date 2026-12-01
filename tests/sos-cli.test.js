import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const cliPath = path.join(repoRoot, 'bin', 'sos.js');

function makeFixture() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'sos-cli-test-'));
  return {
    root,
    project: path.join(root, 'project'),
    sosHome: path.join(root, '.sos-home'),
    sosUserHome: path.join(root, '.sos-user')
  };
}

function runSos(args, fixture, options = {}) {
  const result = spawnSync(process.execPath, [cliPath, ...args], {
    cwd: options.cwd || repoRoot,
    env: {
      ...process.env,
      SOS_HOME: fixture.sosHome,
      SOS_USER_HOME: fixture.sosUserHome
    },
    encoding: 'utf8'
  });

  if (options.allowFailure !== true && result.status !== 0) {
    assert.fail(`sos ${args.join(' ')} failed\nstdout:\n${result.stdout}\nstderr:\n${result.stderr}`);
  }

  return result;
}

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

test('fresh install creates project core and fake user home', () => {
  const fixture = makeFixture();
  try {
    runSos(['install', '--target', fixture.project, '--yes'], fixture);

    assert.ok(fs.existsSync(path.join(fixture.project, '.sos', 'sos.json')));
    assert.ok(fs.existsSync(path.join(fixture.project, '.sos', 'context', 'PM.md')));
    assert.ok(fs.existsSync(path.join(fixture.project, '.sos', 'templates', 'adr.md')));
    assert.ok(fs.existsSync(path.join(fixture.project, '.sos', 'frameworks', 'agentic-sdlc', 'README.md')));
    assert.ok(fs.existsSync(path.join(fixture.project, '.sos', 'frameworks', 'bridge-mode', 'README.md')));
    assert.ok(fs.existsSync(path.join(fixture.project, '.sos', 'frameworks', 'mission-control', 'README.md')));
    assert.ok(fs.existsSync(path.join(fixture.project, 'docs', 'projecting', 'plan.md')));
    assert.ok(fs.existsSync(path.join(fixture.project, 'specs', 'README.md')));
    assert.equal(fs.existsSync(path.join(fixture.project, 'vault')), false);
    assert.ok(fs.existsSync(path.join(fixture.project, '.claude', 'PM.md')));
    assert.ok(fs.existsSync(path.join(fixture.project, 'AGENTS.md')));
    assert.ok(fs.existsSync(path.join(fixture.project, 'CLAUDE.md')));
    assert.ok(fs.existsSync(path.join(fixture.project, '.sos', 'sos-change.log')));
    assert.ok(fs.existsSync(path.join(fixture.sosUserHome, 'sos-user.json')));

    const status = runSos(['status', '--target', fixture.project, '--json'], fixture);
    const parsed = JSON.parse(status.stdout);
    assert.equal(parsed.SosUserHome, fixture.sosUserHome);
    assert.equal(parsed.SosHome, fixture.sosHome);
    assert.equal(parsed.Status, 'healthy');
    assert.equal(parsed.ProjectingDocCount, 5);

    const metadata = readJson(path.join(fixture.project, '.sos', 'sos.json'));
    assert.equal(metadata.repo_relationships.role, 'product');
    assert.ok(Array.isArray(metadata.repo_relationships.products));
    assert.ok(Array.isArray(metadata.repo_relationships.bridges));
    assert.equal(metadata.mission_control.enabled, false);
    assert.ok(Array.isArray(metadata.mission_control.accepted_segments));
    assert.ok(Array.isArray(metadata.mission_control.proposed_appraisals));
    assert.ok(Array.isArray(metadata.mission_control.allocations));
  } finally {
    fs.rmSync(fixture.root, { recursive: true, force: true });
  }
});

test('audit reports product local-agent-state directory unless ignored', () => {
  const fixture = makeFixture();
  try {
    runSos(['install', '--target', fixture.project, '--yes'], fixture);
    fs.mkdirSync(path.join(fixture.project, 'local-agent-state'), { recursive: true });

    const failedAudit = runSos(['audit', '--target', fixture.project, '--json'], fixture, { allowFailure: true });
    assert.notEqual(failedAudit.status, 0);
    const failed = JSON.parse(failedAudit.stdout);
    assert.equal(failed.BridgeModeIssueCount, 1);

    fs.appendFileSync(path.join(fixture.project, '.gitignore'), '\nlocal-agent-state/\n', 'utf8');
    const passedAudit = runSos(['audit', '--target', fixture.project, '--json'], fixture);
    const passed = JSON.parse(passedAudit.stdout);
    assert.equal(passed.Status, 'healthy');
    assert.equal(passed.BridgeModeIssueCount, 0);
  } finally {
    fs.rmSync(fixture.root, { recursive: true, force: true });
  }
});

test('solution install records solution-control role', () => {
  const fixture = makeFixture();
  try {
    runSos(['install', '--target', fixture.project, '--node-kind', 'solution', '--yes'], fixture);

    const metadata = readJson(path.join(fixture.project, '.sos', 'sos.json'));
    assert.equal(metadata.node.kind, 'solution');
    assert.equal(metadata.repo_relationships.role, 'solution-control');
  } finally {
    fs.rmSync(fixture.root, { recursive: true, force: true });
  }
});

test('solution audit reports registered product missing SOS and install --products applies it', () => {
  const fixture = makeFixture();
  try {
    const solution = path.join(fixture.root, 'solution');
    const product = path.join(solution, 'tm2');
    fs.mkdirSync(path.join(product, '.git'), { recursive: true });

    runSos(['install', '--target', solution, '--node-kind', 'solution', '--yes'], fixture);

    const metadataPath = path.join(solution, '.sos', 'sos.json');
    const metadata = readJson(metadataPath);
    metadata.repo_relationships.products = [{
      id: 'tm2',
      name: 'TM2',
      local_path: 'tm2',
      issue_tracker_repo: 'org/tm2'
    }];
    fs.writeFileSync(metadataPath, `${JSON.stringify(metadata, null, 2)}\n`, 'utf8');

    const failedAudit = runSos(['audit', '--target', solution, '--json'], fixture, { allowFailure: true });
    assert.notEqual(failedAudit.status, 0);
    const failed = JSON.parse(failedAudit.stdout);
    assert.equal(failed.ProductRepoCount, 1);
    assert.equal(failed.ProductRepoMissingSosCount, 1);
    assert.equal(failed.ProductRepoIssueCount, 1);

    runSos(['install', '--target', solution, '--products', '--yes'], fixture);

    assert.ok(fs.existsSync(path.join(product, '.sos', 'sos.json')));
    const productMetadata = readJson(path.join(product, '.sos', 'sos.json'));
    assert.equal(productMetadata.node.kind, 'project');
    assert.equal(productMetadata.repo_relationships.role, 'product');
  } finally {
    fs.rmSync(fixture.root, { recursive: true, force: true });
  }
});

test('solution audit treats legacy-only product SOS as missing current core', () => {
  const fixture = makeFixture();
  try {
    const solution = path.join(fixture.root, 'solution');
    const product = path.join(solution, 'tm2');
    fs.mkdirSync(path.join(product, '.git'), { recursive: true });
    fs.mkdirSync(path.join(product, '.claude', 'sos'), { recursive: true });
    fs.writeFileSync(path.join(product, '.claude', 'sos', 'sos.json'), `${JSON.stringify({
      sos_version: '0.2.0',
      template_version: '0.2.0'
    }, null, 2)}\n`, 'utf8');

    runSos(['install', '--target', solution, '--node-kind', 'solution', '--yes'], fixture);

    const metadataPath = path.join(solution, '.sos', 'sos.json');
    const metadata = readJson(metadataPath);
    metadata.repo_relationships.products = [{
      id: 'tm2',
      name: 'TM2',
      local_path: 'tm2',
      issue_tracker_repo: 'org/tm2'
    }];
    fs.writeFileSync(metadataPath, `${JSON.stringify(metadata, null, 2)}\n`, 'utf8');

    const failedAudit = runSos(['audit', '--target', solution, '--json'], fixture, { allowFailure: true });
    assert.notEqual(failedAudit.status, 0);
    const failed = JSON.parse(failedAudit.stdout);
    assert.equal(failed.ProductRepoCount, 1);
    assert.equal(failed.ProductRepoMissingSosCount, 1);
    assert.equal(failed.ProductRepoIssueCount, 1);
  } finally {
    fs.rmSync(fixture.root, { recursive: true, force: true });
  }
});

test('audit reports incomplete Mission Control sessions', () => {
  const fixture = makeFixture();
  try {
    runSos(['install', '--target', fixture.project, '--yes'], fixture);
    const metadataPath = path.join(fixture.project, '.sos', 'sos.json');
    const metadata = readJson(metadataPath);
    metadata.mission_control.enabled = true;
    fs.writeFileSync(metadataPath, `${JSON.stringify(metadata, null, 2)}\n`, 'utf8');

    const failedAudit = runSos(['audit', '--target', fixture.project, '--json'], fixture, { allowFailure: true });
    assert.notEqual(failedAudit.status, 0);
    const failed = JSON.parse(failedAudit.stdout);
    assert.ok(failed.MissionControlIssueCount >= 3);

    metadata.mission_control.session_name = 'issue-11-mission-control';
    metadata.mission_control.controller.agent = 'Codex';
    metadata.mission_control.handoff.status = 'active';
    metadata.mission_control.handoff.updated_at = '2026-05-25';
    fs.writeFileSync(metadataPath, `${JSON.stringify(metadata, null, 2)}\n`, 'utf8');

    const passedAudit = runSos(['audit', '--target', fixture.project, '--json'], fixture);
    const passed = JSON.parse(passedAudit.stdout);
    assert.equal(passed.Status, 'healthy');
    assert.equal(passed.MissionControlEnabled, true);
    assert.equal(passed.MissionControlIssueCount, 0);
  } finally {
    fs.rmSync(fixture.root, { recursive: true, force: true });
  }
});

test('audit reports accepted Mission Control segment without source-of-truth issue', () => {
  const fixture = makeFixture();
  try {
    runSos(['install', '--target', fixture.project, '--yes'], fixture);
    const metadataPath = path.join(fixture.project, '.sos', 'sos.json');
    const metadata = readJson(metadataPath);
    metadata.mission_control.enabled = true;
    metadata.mission_control.session_name = 'issue-11-mission-control';
    metadata.mission_control.controller.agent = 'Codex';
    metadata.mission_control.handoff.status = 'active';
    metadata.mission_control.handoff.updated_at = '2026-05-25';
    metadata.mission_control.accepted_segments = [{
      id: 'seg-docs',
      name: 'Docs controller',
      status: 'accepted',
      routing_unit: { number: 'RU1', name: 'Docs' },
      owner: 'Codex',
      dependencies: [],
      non_ownership: []
    }];
    fs.writeFileSync(metadataPath, `${JSON.stringify(metadata, null, 2)}\n`, 'utf8');

    const failedAudit = runSos(['audit', '--target', fixture.project, '--json'], fixture, { allowFailure: true });
    assert.notEqual(failedAudit.status, 0);
    const failed = JSON.parse(failedAudit.stdout);
    assert.equal(failed.MissionControlSourceOfTruthIssueGapCount, 1);
    assert.ok(failed.MissionControlIssueCount >= 1);

    metadata.mission_control.accepted_segments[0].product_issue = {
      repo: 'org/product',
      number: 11,
      url: 'https://github.com/org/product/issues/11'
    };
    fs.writeFileSync(metadataPath, `${JSON.stringify(metadata, null, 2)}\n`, 'utf8');

    const passedAudit = runSos(['audit', '--target', fixture.project, '--json'], fixture);
    const passed = JSON.parse(passedAudit.stdout);
    assert.equal(passed.Status, 'healthy');
    assert.equal(passed.MissionControlSourceOfTruthIssueGapCount, 0);
  } finally {
    fs.rmSync(fixture.root, { recursive: true, force: true });
  }
});

test('install preserves existing adapter content and appends shim blocks', () => {
  const fixture = makeFixture();
  try {
    fs.mkdirSync(path.join(fixture.project, '.claude'), { recursive: true });
    fs.writeFileSync(path.join(fixture.project, 'AGENTS.md'), '# Existing Agents\n\nKeep this Codex note.\n', 'utf8');
    fs.writeFileSync(path.join(fixture.project, 'CLAUDE.md'), '# Existing Claude\n\nKeep this Claude note.\n', 'utf8');
    fs.writeFileSync(path.join(fixture.project, '.claude', 'PM.md'), '# Existing PM\n\nKeep this routing note.\n', 'utf8');

    runSos(['install', '--target', fixture.project, '--yes'], fixture);

    const agents = fs.readFileSync(path.join(fixture.project, 'AGENTS.md'), 'utf8');
    const claude = fs.readFileSync(path.join(fixture.project, 'CLAUDE.md'), 'utf8');
    const pm = fs.readFileSync(path.join(fixture.project, '.claude', 'PM.md'), 'utf8');

    assert.match(agents, /Keep this Codex note/);
    assert.match(claude, /Keep this Claude note/);
    assert.match(pm, /Keep this routing note/);
    assert.match(agents, /SOS:BEGIN adapter-shim/);
    assert.match(claude, /SOS:BEGIN adapter-shim/);
    assert.match(pm, /SOS:BEGIN adapter-shim/);
  } finally {
    fs.rmSync(fixture.root, { recursive: true, force: true });
  }
});

test('legacy claude sos metadata is detected before current core exists', () => {
  const fixture = makeFixture();
  try {
    fs.mkdirSync(path.join(fixture.project, '.claude', 'sos'), { recursive: true });
    fs.writeFileSync(path.join(fixture.project, '.claude', 'sos', 'sos.json'), `${JSON.stringify({
      sos_version: '0.1.19',
      template_version: '0.1.19',
      node: { name: 'legacy-node', kind: 'project' }
    }, null, 2)}\n`, 'utf8');

    const status = runSos(['status', '--target', fixture.project, '--json'], fixture, { allowFailure: true });
    const parsed = JSON.parse(status.stdout);

    assert.equal(parsed.LegacyClaudeSosInstalled, true);
    assert.equal(parsed.SosVersion, '0.1.19');
    assert.equal(parsed.NodeName, 'legacy-node');
  } finally {
    fs.rmSync(fixture.root, { recursive: true, force: true });
  }
});

test('task adapter detection does not initialize Backlog.md', () => {
  const fixture = makeFixture();
  try {
    fs.mkdirSync(path.join(fixture.project, '.superpowers'), { recursive: true });
    runSos(['install', '--target', fixture.project, '--yes'], fixture);

    const status = runSos(['status', '--target', fixture.project, '--json'], fixture);
    const parsed = JSON.parse(status.stdout);

    assert.equal(parsed.TaskAdapterDetectionCount, 1);
    assert.equal(fs.existsSync(path.join(fixture.project, '.backlog')), false);
    assert.equal(fs.existsSync(path.join(fixture.project, 'Backlog.md')), false);
  } finally {
    fs.rmSync(fixture.root, { recursive: true, force: true });
  }
});

test('skills-list includes fake global user skills', () => {
  const fixture = makeFixture();
  try {
    const skillDir = path.join(fixture.sosUserHome, 'skills', 'global-demo');
    fs.mkdirSync(skillDir, { recursive: true });
    fs.writeFileSync(path.join(skillDir, 'SKILL.md'), '# Global Demo\n', 'utf8');

    runSos(['install', '--target', fixture.project, '--yes'], fixture);
    const result = runSos(['skills-list', '--target', fixture.project, '--json'], fixture);
    const parsed = JSON.parse(result.stdout);
    const skill = parsed.Skills.find((item) => item.Name === 'global-demo');

    assert.ok(skill);
    assert.equal(skill.Scope, 'global-user');
    assert.equal(skill.Installed, false);
  } finally {
    fs.rmSync(fixture.root, { recursive: true, force: true });
  }
});
