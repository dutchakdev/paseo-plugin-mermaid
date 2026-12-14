// CI only. Run in a disposable checkout after npm ci and the pinned build.
// Keep the shipped launcher and test the host-facing code with the current SDK.
import { execFileSync } from "node:child_process";
import { mkdtempSync, mkdirSync, readFileSync, rmSync } from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { once } from "node:events";

const json = path => JSON.parse(readFileSync(path, "utf8"));
const npm = (...args) => execFileSync("npm", args, { stdio: "inherit" });
const view = (...args) => JSON.parse(execFileSync("npm", ["view", ...args, "--json"], {encoding:"utf8"}));
const version = view("@getpaseo/cli", "dist-tags.latest");
if (!/^\d+\.\d+\.\d+$/.test(version)) throw Error("Unexpected stable version");
const sdk = ["plugin", "client", "protocol"].map(name => "@getpaseo/" + name);
const peer = view(sdk[0] + "@" + version, "peerDependencies.zod");
const extra = /^\d+\.\d+\.\d+$/.test(peer) ? ["zod@" + peer] : [];
const flags = ["--ignore-scripts", "--no-save", "--no-fund", "--no-audit"];
console.log("Checking Paseo", version);
npm("install", ...flags, ...sdk.map(name => name + "@" + version), ...extra);
for (const name of sdk) {
  if (json("node_modules/" + name + "/package.json").version !== version) throw Error("Unexpected SDK version");
}
const { id, requirements } = json("paseo-plugin.json");
const { assertPluginCompatibility } = await import("@getpaseo/protocol/plugin-requirements");
for (const runtime of ["daemon", "app"]) assertPluginCompatibility({ id, requirements, runtime, version });
npm("run", "typecheck");
// The live collector tests should only see a disposable home.
const testHome = mkdtempSync(join(tmpdir(), "paseo-test-home-"));
try {
  execFileSync("npm", ["test", "--", "--maxWorkers=2"], {
    stdio: "inherit", env: { ...process.env, HOME: testHome, PASEO_HOME: join(testHome, ".paseo"), CI: "true" },
  });
} finally { rmSync(testHome, {recursive:true,force:true}); }

const root = mkdtempSync(join(tmpdir(), "paseo-check-"));
const home = join(root, "daemon");
const env = { HOME: join(root, "user"), PATH: process.env.PATH, PASEO_HOME: home, CI: "true" };
mkdirSync(env.HOME);
const cli = (...args) => JSON.parse(execFileSync(join(root,"node_modules/.bin/paseo"),
  [...args,"--home",home,"--json"], { env, cwd:root, encoding:"utf8", timeout:150000, stdio:["ignore","pipe","inherit"] }));
let started = false;
try {
  npm("install", "--prefix", root, ...flags, "@getpaseo/cli@" + version);
  const server = createServer();
  server.listen(0,"127.0.0.1");
  await once(server,"listening");
  const listen = "127.0.0.1:" + server.address().port;
  await new Promise(done => server.close(done));
  cli("daemon","config","set","daemon.listen",listen,"--string");
  cli("daemon","config","set","pluginsEnabled","true");
  cli("daemon","config","set","agents.skills.selection",'{"mode":"custom","skills":[]}');
  cli("daemon","config","set","features.dictation.enabled","false");
  started = true;
  if (cli("daemon","start","--timeout","100").listen !== listen) throw Error("Wrong daemon");
  cli("plugin","install",resolve("."));
  for (let i=0; i<30; i++) {
    const result = cli("plugin","ls");
    const plugin = (result.plugins ?? result).find(entry => entry.id === id);
    if (plugin?.status === "failed") throw Error(plugin.error || "Plugin failed");
    if (plugin?.status === "running" && JSON.stringify(cli("plugin","logs",id)).includes("Plugin ready")) {
      console.log(id, "ready on", version);
      break;
    }
    if (i === 29) throw Error("Plugin did not become ready");
    await new Promise(done => setTimeout(done,1000));
  }
} finally {
  if (started) cli("daemon","stop");
  rmSync(root,{recursive:true,force:true});
}
