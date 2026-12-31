"use strict";

// Darwin (macOS) platform contract for the tunnel invocation builder and the
// locale resolution order. The POSIX else-branch must serve darwin exactly as
// it serves linux, without any wsl.exe wrapping.

const assert = require("node:assert/strict");
const { buildInvocation } = require("../src/tunnelClient");
const { operatingSystemLocales } = require("../src/localization");

const home = "/Users/tester/repositories/nicolas/ai4dev/ai4dev-gcloud/ai4dev-gcloud-cli";

const darwinInvocation = buildInvocation({
  platform: "darwin",
  installPath: home,
  action: "status",
});
assert.equal(darwinInvocation.command, "/bin/bash");
assert.deepEqual(darwinInvocation.args.slice(0, 4), ["-lc", darwinInvocation.args[1], "ai4dev-gcloud-tunnel", home]);
assert.equal(darwinInvocation.args.at(-4), home);
assert.equal(darwinInvocation.args.at(-3), "status");
assert.equal(darwinInvocation.args.at(-1), "true");
assert.ok(!darwinInvocation.args.includes("wsl.exe"));
assert.notEqual(darwinInvocation.command, "wsl.exe");

const darwinPresence = buildInvocation({
  platform: "darwin",
  installPath: "/opt/ai4dev-gcloud",
  action: "status",
  presentationId: "b".repeat(32),
  presentationFocused: true,
  presentationTtlSeconds: 75,
});
assert.equal(darwinPresence.command, "/usr/bin/env");
assert.deepEqual(darwinPresence.args.slice(0, 4), [
  "AI4DEV_GCLOUD_PRESENTATION_ID=" + "b".repeat(32),
  "AI4DEV_GCLOUD_PRESENTATION_FOCUSED=1",
  "AI4DEV_GCLOUD_PRESENTATION_TTL=75",
  "/bin/bash",
]);
assert.equal(darwinPresence.args.at(-3), "status");

const darwinLogs = buildInvocation({
  platform: "darwin",
  installPath: home,
  action: "logs",
  logLines: 125,
});
assert.equal(darwinLogs.command, "/bin/bash");
assert.equal(darwinLogs.args.at(-3), "logs");
assert.equal(darwinLogs.args.at(-2), "125");

// A darwin host never reads the WSL distro option, even when one is configured.
const darwinWithDistro = buildInvocation({
  platform: "darwin",
  remoteName: undefined,
  distro: "FedoraLinux-44",
  installPath: home,
  action: "connect",
});
assert.equal(darwinWithDistro.command, "/bin/bash");
assert.ok(!darwinWithDistro.args.includes("FedoraLinux-44"));

// Windows via a Remote-WSL window and darwin share the same POSIX shape.
const wslRemote = buildInvocation({
  platform: "win32",
  remoteName: "wsl",
  installPath: "/home/tester/repositories/nicolas/ai4dev/ai4dev-gcloud/ai4dev-gcloud-cli",
  action: "status",
});
assert.deepEqual(Object.keys(wslRemote).sort(), Object.keys(darwinInvocation).sort());
assert.equal(wslRemote.command, darwinInvocation.command);
assert.equal(wslRemote.args.length, darwinInvocation.args.length);

// Locale order on darwin: environment variables first, then the VS Code locale.
assert.deepEqual(
  operatingSystemLocales("darwin", {
    LC_ALL: "C",
    LC_MESSAGES: "fr_FR.UTF-8",
    LANG: "en_US.UTF-8",
  }, "de-DE"),
  ["C", "fr_FR.UTF-8", "en_US.UTF-8", "de-DE"]
);
assert.deepEqual(
  operatingSystemLocales("darwin", { LANG: "ja_JP.UTF-8" }, "en-US"),
  ["ja_JP.UTF-8", "en-US"]
);

console.log("ai4dev_tunnel_darwin_test: PASS");
