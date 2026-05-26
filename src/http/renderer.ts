import { readFile } from "node:fs/promises";
import type { ServerResponse } from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ejs from "ejs";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const contentTypes: Record<string, string> = {
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
};

export class Renderer {
  private readonly viewsDir = path.join(rootDir, "src", "views");
  private readonly publicDir = path.join(rootDir, "src", "public");

  async page(res: ServerResponse, view: string, data: Record<string, unknown>, statusCode = 200) {
    const body = await ejs.renderFile(path.join(this.viewsDir, `${view}.ejs`), data);
    const html = await ejs.renderFile(path.join(this.viewsDir, "layout.ejs"), { ...data, body });
    this.html(res, html, statusCode);
  }

  async static(res: ServerResponse, pathname: string) {
    const filePath = path.join(this.publicDir, pathname.replace("/public/", ""));
    const ext = path.extname(filePath);

    try {
      const file = await readFile(filePath);
      res.writeHead(200, { "Content-Type": contentTypes[ext] ?? "application/octet-stream" });
      res.end(file);
    } catch {
      this.text(res, "Not found", 404);
    }
  }

  redirect(res: ServerResponse, location: string) {
    res.writeHead(302, { Location: location });
    res.end();
  }

  text(res: ServerResponse, text: string, statusCode = 200) {
    res.writeHead(statusCode, { "Content-Type": "text/plain; charset=utf-8" });
    res.end(text);
  }

  private html(res: ServerResponse, html: string, statusCode: number) {
    res.writeHead(statusCode, { "Content-Type": "text/html; charset=utf-8" });
    res.end(html);
  }
}
