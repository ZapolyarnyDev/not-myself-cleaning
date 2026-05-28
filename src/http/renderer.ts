import path from "node:path";
import { fileURLToPath } from "node:url";
import ejs from "ejs";
import type { Response } from "express";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
export class Renderer {
  private readonly viewsDir = path.join(rootDir, "src", "views");

  async page(res: Response, view: string, data: Record<string, unknown>, statusCode = 200) {
    const body = await ejs.renderFile(path.join(this.viewsDir, `${view}.ejs`), data);
    const html = await ejs.renderFile(path.join(this.viewsDir, "layout.ejs"), { ...data, body });
    this.html(res, html, statusCode);
  }

  redirect(res: Response, location: string) {
    res.redirect(location);
  }

  text(res: Response, text: string, statusCode = 200) {
    res.status(statusCode).type("text/plain; charset=utf-8").send(text);
  }

  private html(res: Response, html: string, statusCode: number) {
    res.status(statusCode).type("text/html; charset=utf-8").send(html);
  }
}
