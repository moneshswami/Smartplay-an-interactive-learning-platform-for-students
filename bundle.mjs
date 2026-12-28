import { all } from "./catalogue.js";
import fs from "node:fs";
const assets = {};
for (const file of fs.readdirSync("dist", { recursive: true })) {
  if (!/\.(js|css|html)$/.test(file)) continue;
  const type = file.endsWith(".html")
    ? "text/html"
    : file.endsWith(".css")
      ? "text/css"
      : "text/javascript";
  assets["/" + file] = {
    content: fs.readFileSync("dist/" + file, "utf8"),
    type: type + "; charset=utf-8",
  };
}
fs.mkdirSync("dist/server", { recursive: true });
fs.mkdirSync("dist/.openai", { recursive: true });
if (fs.existsSync(".openai/hosting.json")) fs.copyFileSync(".openai/hosting.json", "dist/.openai/hosting.json");
fs.writeFileSync(
  "dist/server/index.js",
  "const assets=" +
    JSON.stringify(assets) +
    ";\n" +
    fs.readFileSync("questions.js", "utf8").replaceAll("export ", "") +
    "\n" +
    "const studyScope=new Map(" +
    JSON.stringify(all.map(({id,grade,board,links}) => [id,{grade,board,links:links?.length}])) +
    ");\n" +
    fs.readFileSync("coach.js", "utf8").replaceAll("export ", "") + "\n" +
    fs.readFileSync("mysql-store.js", "utf8") + "\n" +
    fs.readFileSync("school.js", "utf8") +
    "\n" +
    fs.readFileSync("worker.js", "utf8"),
);
