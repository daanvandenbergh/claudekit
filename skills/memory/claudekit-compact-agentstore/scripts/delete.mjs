#!/usr/bin/env node
// Delete approved paths from .agentstore/, re-checking each one right before it goes.
// Usage, from the project root:  node delete.mjs <list> [--apply]
// <list>: first line "# since <ISO time the survey began>", then one path per line, relative to
// .agentstore/. Without --apply nothing is deleted.
// Exit: 0 all passed, 1 something was skipped, 2 refused to run.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

/** Stop before touching anything. */
function refuse(message) {
    console.error(message);
    process.exit(2);
}

const [listArg, mode, ...rest] = process.argv.slice(2);
if (!listArg || rest.length || (mode !== undefined && mode !== "--apply")) refuse("usage: delete.mjs <list> [--apply]");
if (!fs.lstatSync(".agentstore", { throwIfNoEntry: false })?.isDirectory()) refuse("no .agentstore/ directory here");
if (!fs.statSync(listArg, { throwIfNoEntry: false })?.isFile()) refuse(`no such list: ${listArg}`);

const store = fs.realpathSync(".agentstore");
const listFile = fs.realpathSync(listArg);
const [header, ...lines] = fs.readFileSync(listFile, "utf8").split("\n");
const since = Date.parse(/^# since (\d{4}-\d\d-\d\dT\d\d:\d\d(?::\d\d(?:\.\d+)?)?Z)$/.exec(header)?.[1] ?? "");
if (!(since <= Date.now())) refuse('the first line must be "# since <UTC time the survey began, like 2026-01-31T09:00:00Z>"');

/** One spelling for a path, because a file system may ignore case and Unicode form where git does not. */
const fold = (p) => p.normalize("NFC").toLowerCase();

/** Store files whose current content git cannot restore: changed, staged, or hidden from git status. */
function uncommitted() {
    const git = (...args) => execFileSync("git", ["-C", store, ...args], { encoding: "utf8", maxBuffer: 2 ** 30, stdio: "pipe" });
    let prefix;
    try {
        prefix = git("rev-parse", "--show-prefix").replace(/\n$/, "");
    } catch (error) {
        for (let dir = store; ; dir = path.dirname(dir)) {
            if (fs.existsSync(path.join(dir, ".git"))) refuse(`git cannot read this repository: ${error.stderr || error.message}`);
            if (dir === path.dirname(dir)) return [];
        }
    }
    const changed = git("status", "--porcelain", "-z", "--no-renames", "--untracked-files=no", "--", ".")
        .split("\0").filter(Boolean).map((entry) => entry.slice(3 + prefix.length));
    const hidden = git("ls-files", "-v", "-z", "--", ".")
        .split("\0").filter((entry) => /^[a-zS] /.test(entry)).map((entry) => entry.slice(2));
    return [...changed, ...hidden].map(fold);
}
const dirty = uncommitted();
const dirtyFiles = new Set(dirty);

const looksLikeRepo = (names) =>
    names.some((name) => name.toLowerCase() === ".git") || ["HEAD", "objects", "refs"].every((name) => names.includes(name));

/** Directory listings of the folders leading to a target. */
const folders = new Map();
function folder(dir) {
    if (!folders.has(dir)) {
        const names = fs.readdirSync(dir);
        folders.set(dir, { names: new Set(names), repo: dir !== store && looksLikeRepo(names) });
    }
    return folders.get(dir);
}

/** Why this path must stay, or its size and file count when it may go. */
function check(rel) {
    const parts = rel.split("/");
    if (parts.some((part) => part === "" || part === "." || part === "..")) return "not a plain path inside the store";
    let target = store;
    for (const [i, part] of parts.entries()) {
        const { names, repo } = folder(target);
        if (repo) return "inside a git repository";
        if (!names.has(part)) return "does not exist, or is spelled differently on disk";
        target = path.join(target, part);
        const isLast = i === parts.length - 1;
        if (!isLast && !fs.lstatSync(target, { throwIfNoEntry: false })?.isDirectory()) return "goes through a symlink or a file";
    }
    if (listFile === target || listFile.startsWith(target + path.sep)) return "contains the list itself";
    const folded = fold(rel);
    if (dirtyFiles.has(folded) || dirty.some((file) => file.startsWith(`${folded}/`))) return "tracked files with uncommitted changes";

    let bytes = 0;
    let files = 0;
    const pending = [target];
    while (pending.length) {
        const item = pending.pop();
        const stat = fs.lstatSync(item, { throwIfNoEntry: false });
        if (!stat || Math.max(stat.mtimeMs, stat.ctimeMs) >= since) return `changed since the survey: ${path.relative(store, item)}`;
        bytes += (stat.blocks ?? 0) * 512;
        if (!stat.isDirectory()) {
            files += 1;
            continue;
        }
        const names = fs.readdirSync(item);
        if (looksLikeRepo(names)) return `contains a git repository: ${path.relative(store, item)}`;
        for (const name of names) pending.push(path.join(item, name));
    }
    return { target, bytes, files };
}

const wanted = new Set(lines.map((line) => line.replace(/\/$/, "")).filter(Boolean));
const covered = (rel) => {
    for (let i = rel.indexOf("/"); i > 0; i = rel.indexOf("/", i + 1)) if (wanted.has(rel.slice(0, i))) return true;
    return false;
};
let bytes = 0;
let files = 0;
let skipped = 0;
for (const rel of wanted) {
    if (covered(rel)) continue; // its folder is on the list too
    let result;
    try {
        result = check(rel);
    } catch (error) {
        result = error.message;
    }
    if (typeof result !== "string" && mode === "--apply") {
        try {
            fs.rmSync(result.target, { recursive: true });
        } catch (error) {
            result = `delete failed, may be partly gone: ${error.message}`;
        }
    }
    if (typeof result === "string") {
        skipped += 1;
        console.log(`SKIP  ${rel}: ${result}`);
        continue;
    }
    bytes += result.bytes;
    files += result.files;
    console.log(`${mode === "--apply" ? "GONE" : "OK  "}  ${rel}`);
}
console.log(`${mode === "--apply" ? "deleted" : "would delete"} ${files} files, ${(bytes / 1e9).toFixed(2)} GB; skipped ${skipped} paths`);
process.exitCode = skipped ? 1 : 0;
