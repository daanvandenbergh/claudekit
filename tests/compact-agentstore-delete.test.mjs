// Tests of the delete script of /claudekit-compact-agentstore. Every case runs in its own throwaway project.
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";

const SCRIPT = path.resolve(import.meta.dirname, "../skills/memory/claudekit-compact-agentstore/scripts/delete.mjs");

/** A project with the given store files; `git` commits them first. */
function project(t, files, { git = false } = {}) {
    const root = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "agentstore-")));
    t.after(() => fs.rmSync(root, { recursive: true, force: true }));
    const at = (rel) => path.join(root, ".agentstore", rel);
    const write = (rel, text = "x") => {
        fs.mkdirSync(path.dirname(at(rel)), { recursive: true });
        fs.writeFileSync(at(rel), text);
    };
    fs.mkdirSync(at("."), { recursive: true });
    for (const rel of files) write(rel);
    const run = (...args) => execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.com", ...args], { cwd: root, stdio: "pipe" });
    if (git) {
        run("init", "-q");
        run("add", "-f", ".agentstore");
        run("commit", "-qm", "x");
    }
    const has = (rel) => Boolean(fs.lstatSync(at(rel), { throwIfNoEntry: false }));
    return { root, at, write, git: run, has };
}

/** Wait past the file clock's step, so "before" and "after" the survey are distinct. */
const tick = () => new Promise((resolve) => setTimeout(resolve, 30));

/** Run the script on `paths`; the survey begins now unless `since` says otherwise. */
async function remove(p, paths, { since, apply = true, env = {} } = {}) {
    await tick();
    const list = path.join(p.root, "list.txt");
    fs.writeFileSync(list, [`# since ${since ?? new Date().toISOString()}`, ...paths, ""].join("\n"));
    const args = [SCRIPT, list, ...(apply ? ["--apply"] : [])];
    const { status, stdout, stderr } = spawnSync(process.execPath, args, { cwd: p.root, encoding: "utf8", env: { ...process.env, ...env } });
    return { status, stdout, stderr };
}

test("deletes files, folders and odd names, and nothing else", async (t) => {
    const p = project(t, ["a/f", "b/f", "c", "sp [a] *", "-dash", "keep/f"]);
    const result = await remove(p, ["a", "b/", "c", "sp [a] *", "-dash"]);
    assert.equal(result.status, 0, result.stdout + result.stderr);
    assert.deepEqual(fs.readdirSync(p.at(".")), ["keep"]);
    assert.match(result.stdout, /deleted 5 files/);
});

test("a dry run deletes nothing", async (t) => {
    const p = project(t, ["a/f"]);
    const result = await remove(p, ["a"], { apply: false });
    assert.equal(result.status, 0);
    assert.match(result.stdout, /OK {4}a\nwould delete 1 files/);
    assert.ok(p.has("a/f"));
});

test("a path listed with its own folder is not a skip", async (t) => {
    const p = project(t, ["a/f", "a/g"]);
    assert.equal((await remove(p, ["a/f", "a"])).status, 0);
    assert.ok(!p.has("a"));
});

test("skips paths outside the store and paths that do not exist", async (t) => {
    const p = project(t, ["a/f"]);
    fs.writeFileSync(path.join(p.root, "outside"), "x");
    const result = await remove(p, ["../outside", ".", "/etc", "a/../a", "a//f", "gone", "a/f/x"]);
    assert.equal(result.status, 1);
    assert.match(result.stdout, /skipped 7 paths/);
    assert.ok(p.has("a/f") && fs.existsSync(path.join(p.root, "outside")));
});

test("removes a symlink but never what it points to, and never goes through one", async (t) => {
    const p = project(t, ["d/f"]);
    fs.mkdirSync(path.join(p.root, "out"));
    fs.writeFileSync(path.join(p.root, "out/victim"), "x");
    fs.symlinkSync("../out", p.at("link"));
    fs.symlinkSync("nowhere", p.at("dangling"));
    fs.symlinkSync("../../out", p.at("d/inner"));
    assert.equal((await remove(p, ["link/victim"])).status, 1);
    assert.equal((await remove(p, ["link", "dangling", "d"])).status, 0);
    assert.deepEqual(fs.readdirSync(p.at(".")), []);
    assert.ok(fs.existsSync(path.join(p.root, "out/victim")));
});

test("skips what changed since the survey, also when its mtime is old", async (t) => {
    const p = project(t, ["edited/f", "added/f", "swapped", "same"]);
    await tick();
    const since = new Date().toISOString();
    await tick();
    p.write("edited/f", "new");
    p.write("added/deep/new");
    p.write("other");
    fs.utimesSync(p.at("other"), 1, 1);
    fs.renameSync(p.at("other"), p.at("swapped"));
    const result = await remove(p, ["edited", "added", "swapped", "same"], { since });
    assert.equal(result.status, 1);
    assert.match(result.stdout, /skipped 3 paths/);
    assert.ok(p.has("edited/f") && p.has("added/f") && p.has("swapped") && !p.has("same"));
});

test("skips tracked files git cannot restore, deletes committed and untracked ones", async (t) => {
    const p = project(t, ["dirty/f", "staged", "hidden", "clean/f", "Case/f"], { git: true });
    p.write("dirty/f", "new");
    p.write("Case/f", "new");
    p.write("staged", "new");
    p.git("add", "-f", ".agentstore/staged");
    p.write("staged", "x");
    p.git("update-index", "--skip-worktree", ".agentstore/hidden");
    p.write("hidden", "new");
    p.write("untracked");
    const result = await remove(p, ["dirty", "dirty/f", "staged", "hidden", "case/f", "Case", "clean", "untracked"]);
    assert.equal(result.status, 1);
    for (const rel of ["dirty/f", "staged", "hidden", "Case/f"]) assert.ok(p.has(rel), rel);
    assert.ok(!p.has("clean") && !p.has("untracked"));
});

test("finds uncommitted changes when the project is a folder of a larger repository", async (t) => {
    const p = project(t, ["dirty/f", "clean/f"]);
    const outer = path.join(p.root, "outer");
    fs.mkdirSync(outer);
    fs.renameSync(p.at("."), path.join(outer, ".agentstore"));
    p.git("init", "-q");
    p.git("add", "-f", "outer");
    p.git("commit", "-qm", "x");
    fs.writeFileSync(path.join(outer, ".agentstore/dirty/f"), "new");
    await tick();
    const list = path.join(p.root, "list.txt");
    fs.writeFileSync(list, `# since ${new Date().toISOString()}\ndirty\nclean\n`);
    const { status } = spawnSync(process.execPath, [SCRIPT, list, "--apply"], { cwd: outer });
    assert.equal(status, 1);
    assert.deepEqual(fs.readdirSync(path.join(outer, ".agentstore")), ["dirty"]);
});

test("skips git repositories, from above and from inside", async (t) => {
    const p = project(t, ["clone/.git/objects/o", "clone/src/f", "bare/HEAD", "bare/objects/o", "bare/refs/r", "in/clone/.git"]);
    const result = await remove(p, ["clone/src", "clone/.git/objects", "bare/objects", "in"]);
    assert.match(result.stdout, /skipped 4 paths/);
    assert.equal((await remove(p, ["clone", "bare"])).status, 1);
    assert.ok(p.has("clone/src/f") && p.has("bare/objects/o") && p.has("in/clone/.git"));
});

test("works in a repository without commits, keeping what is staged", async (t) => {
    const p = project(t, ["staged", "loose"]);
    p.git("init", "-q");
    p.git("add", "-f", ".agentstore/staged");
    assert.equal((await remove(p, ["staged", "loose"])).status, 1);
    assert.deepEqual(fs.readdirSync(p.at(".")), ["staged"]);
});

test("refuses to run when git cannot read the repository", async (t) => {
    const p = project(t, ["f"], { git: true });
    // The machine's own git config may trust every directory (GitHub's runners do), so leave it out.
    const env = { GIT_TEST_ASSUME_DIFFERENT_OWNER: "1", GIT_CONFIG_NOSYSTEM: "1", GIT_CONFIG_GLOBAL: "/dev/null" };
    const result = await remove(p, ["f"], { env });
    assert.equal(result.status, 2);
    assert.ok(p.has("f"));
});

test("refuses a list without a valid survey time, and wrong usage", async (t) => {
    const p = project(t, ["f"]);
    for (const since of ["", "yesterday", "2999-01-01T00:00:00Z", "2026-01-01"]) {
        assert.equal((await remove(p, ["f"], { since })).status, 2, since);
    }
    for (const args of [[], ["missing"], ["list.txt", "--force"], ["list.txt", "--apply", "x"]]) {
        assert.equal(spawnSync(process.execPath, [SCRIPT, ...args], { cwd: p.root }).status, 2, args.join(" "));
    }
    assert.ok(p.has("f"));
});

test("never deletes the folder that holds the list", async (t) => {
    const p = project(t, ["tmp/job/f"]);
    await tick();
    const since = new Date(Date.now() + 5).toISOString();
    const list = p.at("tmp/job/list.txt");
    fs.writeFileSync(list, `# since ${since}\ntmp\n`);
    await tick();
    const { status, stdout } = spawnSync(process.execPath, [SCRIPT, list, "--apply"], { cwd: p.root, encoding: "utf8" });
    assert.equal(status, 1);
    assert.match(stdout, /contains the list itself/);
});
